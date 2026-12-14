import type { AuthConfig } from "./config";

export type Workspace = { organization_id: string; membership_id: string; code: string; display_name: string };
export type Identity = { email: string; workspaces: Workspace[] };
export type Outcome<T> = { ok: true; value: T } | { ok: false; status: 401 | 403 | 503 };
type Transport = typeof fetch;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const validToken = (v: unknown): v is string =>
  typeof v === "string" && v.length <= 3400 && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(v);
const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const fail = (status: 401 | 403 | 503): Outcome<never> => ({ ok: false, status });

async function request(config: AuthConfig, path: string, transport: Transport, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("apikey", config.key);
  headers.set("accept", "application/json");
  return transport(config.provider + path, { ...init, headers, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000) });
}
function providerFailure(status: number): Outcome<never> {
  return fail(status === 400 || status === 401 || status === 403 ? 401 : 503);
}
function parseWorkspace(row: unknown): Workspace | null {
  if (!obj(row) || typeof row.organization_id !== "string" || !uuid.test(row.organization_id) ||
    typeof row.membership_id !== "string" || !uuid.test(row.membership_id) ||
    typeof row.code !== "string" || !row.code || row.code.length > 40 ||
    typeof row.display_name !== "string" || !row.display_name || row.display_name.length > 150) return null;
  return { organization_id: row.organization_id, membership_id: row.membership_id, code: row.code, display_name: row.display_name };
}
// Auth server authenticates the token; PostgREST independently verifies it and
// applies M01.3 live session/membership predicates through the invoker view.
// No JWT decoding as authorization, caller-supplied organization, or secret key.
export async function verifyIdentity(config: AuthConfig, token: string, transport: Transport = fetch): Promise<Outcome<Identity>> {
  if (!validToken(token)) return fail(401);
  const headers = { Authorization: "Bearer " + token };
  try {
    const userResponse = await request(config, "/auth/v1/user", transport, { headers });
    if (!userResponse.ok) return providerFailure(userResponse.status);
    const user: unknown = await userResponse.json();
    if (!obj(user) || typeof user.id !== "string" || !uuid.test(user.id) ||
      typeof user.email !== "string" || !user.email || user.email.length > 254 ||
      typeof user.email_confirmed_at !== "string" || !user.email_confirmed_at ||
      user.is_anonymous === true || user.deleted_at || (typeof user.banned_until === "string" && Date.parse(user.banned_until) > Date.now())) return fail(401);
    const response = await request(config, "/rest/v1/my_workspaces?select=organization_id,membership_id,code,display_name&order=code.asc&limit=101", transport,
      { headers: { ...headers, "Accept-Profile": "met_api" } });
    if (!response.ok) return response.status === 401 ? fail(401) : fail(503);
    const rows: unknown = await response.json();
    if (!Array.isArray(rows) || rows.length > 100) return fail(503);
    const workspaces: Workspace[] = [];
    for (const row of rows) {
      const workspace = parseWorkspace(row);
      if (!workspace) return fail(503);
      workspaces.push(workspace);
    }
    if (!workspaces.length) return fail(403);
    return { ok: true, value: { email: user.email, workspaces } };
  } catch { return fail(503); }
}
export async function revokeSession(config: AuthConfig, token: string, transport: Transport = fetch): Promise<boolean> {
  if (!validToken(token)) return true;
  try {
    const r = await request(config, "/auth/v1/logout?scope=local", transport, { method: "POST", headers: { Authorization: "Bearer " + token } });
    return r.ok || r.status === 401;
  } catch { return false; }
}
export async function signIn(config: AuthConfig, email: string, password: string, transport: Transport = fetch): Promise<Outcome<{ token: string; maxAge: number; identity: Identity }>> {
  try {
    const response = await request(config, "/auth/v1/token?grant_type=password", transport, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password })
    });
    if (!response.ok) return providerFailure(response.status);
    const body: unknown = await response.json();
    if (!obj(body) || !validToken(body.access_token) || typeof body.expires_in !== "number" ||
      !Number.isFinite(body.expires_in) || body.expires_in < 1) return fail(503);
    const token = body.access_token;
    const checked = await verifyIdentity(config, token, transport);
    if (!checked.ok) { await revokeSession(config, token, transport); return checked; }
    // Short-lived access-only browser session. Discard provider refresh token.
    // Cookie lifetime is capped; stolen tokens may last until provider expiry or revocation.
    return { ok: true, value: { token, maxAge: Math.min(900, Math.floor(body.expires_in)), identity: checked.value } };
  } catch { return fail(503); }
}
