import { NextRequest, NextResponse } from "next/server";
import { readAuthConfig } from "@/lib/auth-foundation/config";
import { protectedStaging } from "@/lib/auth-foundation/mode";
import { signIn, verifyIdentity, revokeSession, validToken } from "@/lib/auth-foundation/provider";

const COOKIE = "__Host-met-foundation";
const options = { httpOnly: true, secure: true, sameSite: "strict" as const, path: "/" };
const response = (data: unknown, status = 200) => NextResponse.json(data, {
  status, headers: { "Cache-Control": "private, no-store, max-age=0", "Pragma": "no-cache", "X-Content-Type-Options": "nosniff", "Vary": "Cookie" }
});
const cleared = (r: NextResponse) => { r.cookies.set(COOKIE, "", { ...options, maxAge: 0 }); return r; };
const error = (status: number) => response({ error: status === 401 ? "Sign-in required or credentials invalid." :
  status === 403 ? "No authorized active MET membership." : status === 429 ? "Try again later." : "Authentication unavailable." }, status);
function configFor(req: NextRequest) {
  const config = protectedStaging ? readAuthConfig(process.env) : null;
  // Exact configured origin; reject deployment aliases and host mismatches.
  return config && req.nextUrl.origin === config.origin ? config : null;
}
async function readBody(req: NextRequest): Promise<unknown> {
  if (!req.body) return null;
  const reader = req.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let length = 0, text = "";
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      length += part.value.byteLength;
      if (length > 4096) { await reader.cancel(); return null; }
      text += decoder.decode(part.value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch { return null; } finally { reader.releaseLock(); }
}
export async function GET(req: NextRequest) {
  const config = configFor(req);
  if (!config) return error(503);
  const token = req.cookies.get(COOKIE)?.value;
  if (!validToken(token)) return cleared(error(401));
  const result = await verifyIdentity(config, token);
  if (!result.ok) return result.status === 503 ? error(503) : cleared(error(result.status));
  return response(result.value);
}
export async function POST(req: NextRequest) {
  const config = configFor(req);
  if (!config) return error(503);
  if (req.headers.get("origin") !== config.origin || req.headers.get("sec-fetch-site") === "cross-site" ||
    req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json")
    return response({ error: "Request rejected." }, 403);
  const body = await readBody(req);
  if (!body || typeof body !== "object" || Array.isArray(body)) return response({ error: "Invalid request." }, 400);
  const input = body as Record<string, unknown>;
  const existing = req.cookies.get(COOKIE)?.value;
  if (input.action === "logout") {
    const revoked = !validToken(existing) || await revokeSession(config, existing);
    return cleared(response({ signedOut: true, revoked }, revoked ? 200 : 503));
  }
  if (input.action !== "login" || typeof input.email !== "string" || typeof input.password !== "string" ||
    input.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim()) ||
    input.password.length < 1 || input.password.length > 1024) return response({ error: "Enter a valid work email and password." }, 400);
  // Require logout before replacing an existing session.
  if (validToken(existing)) return response({ error: "Sign out before switching accounts." }, 409);
  const result = await signIn(config, input.email.trim(), input.password);
  if (!result.ok) return cleared(error(result.status));
  const r = response(result.value.identity);
  r.cookies.set(COOKIE, result.value.token, { ...options, maxAge: result.value.maxAge });
  return r;
}
