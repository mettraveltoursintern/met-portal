// Server-only configuration parser; no provider calls and no implicit demo fallback.
export type AuthConfig = { origin: string; provider: string; key: string };
export function readAuthConfig(env: Record<string, string | undefined>): AuthConfig | null {
  if (env.MET_RUNTIME_MODE !== "protected-staging" || env.MET_STAGING_AUTH_ENABLED !== "true") return null;
  try {
    const origin = new URL(env.MET_APP_URL ?? "");
    const provider = new URL(env.MET_STAGING_SUPABASE_URL ?? "");
    const key = env.MET_STAGING_SUPABASE_PUBLISHABLE_KEY ?? "";
    const clean = (u: URL) => u.protocol === "https:" && !u.username && !u.password && u.pathname === "/" && !u.search && !u.hash && !u.port;
    if (!clean(origin) || !clean(provider) || !/^[a-z0-9]+\.supabase\.co$/.test(provider.hostname) ||
      provider.hostname === "lptmdnmiwlixsxiwwzvi.supabase.co" ||
      !/^sb_publishable_[A-Za-z0-9_-]{10,200}$/.test(key)) return null;
    if (origin.hostname === "met-portal.vercel.app" || origin.origin === provider.origin) return null;
    return { origin: origin.origin, provider: provider.origin, key };
  } catch { return null; }
}
