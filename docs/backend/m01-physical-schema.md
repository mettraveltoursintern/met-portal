# M01.1 — Physical database foundation (review candidate)

**Status:** drafted, not executed; no live migration, user, permission grant, application change or deployment. PR #32 merged, baseline main 682a7ecc95e7875ddc1a58fd222f563eb485a803. Source: approved M00 [foundation specification](m01-foundation-spec.md) and [permission matrix](m00-permission-matrix.md), Infrastructure Blueprint v0.2. Read them together. F01–F08 physical candidate only; M01.2 constraints hardening and M01.3 policy implementation remain required.

## Files
- [m01-preflight.sql](../../database/drafts/m01-preflight.sql): read-only catalog and count checks.
- [m01-foundation.sql](../../database/drafts/m01-foundation.sql): atomic, additive, 15 tables in three private schemas. Existing public auth tables, met_private helpers and auth users are untouched. Guard rejects canonical schema collisions, partial legacy tables, nonempty legacy or Auth records; fresh isolated or empty full legacy supported. It is not a substitute for environment designation, backup, grants/dependency inventory or a deployment lock.
- [m01-foundation.test.sql](../../tests/sql/m01-foundation.test.sql): transactional synthetic structural tests with rollback. Run only on a disposable instance. Never test against actual MET project.

## Physical table inventory
| Schema | Tables |
|---|---|
| core (6) | organizations, departments, positions, employees, employee_positions, reporting_lines |
| identity (8) | user_profiles, memberships, roles, permissions, role_permissions, role_grants, invitations, user_preferences |
| platform (1) | audit_events |

Organization root and global user profile exceptions; other tables use organization FK and composite same-org references. Stable UUIDs, code uniqueness, bounded text, explicit optional links, date/status checks, row_version and timestamps, restrictive historical FKs. A profile may be detached/inactive; auth_user_id has ON DELETE RESTRICT to preserve history. Future offboarding must revoke sessions, suspend access and explicitly detach before provider deletion. An active profile requires a provider ID and email value, but **verified email and active profile/organization/membership checks require future authorized server logic**. No actual organization or role seed. Many positions do not confer permissions. F06 restricts scopes to organization/department; project scope/FK follows M03. For now an expired unrevoked grant must be explicitly retired before replacement; same for pending expired invitations. Proposed stricter partial unique indexes prevent duplicate open grants/invites. Organization defaults Asia/Manila/PHP are from the blueprint; inactive is safe bootstrap default. Candidate status labels, code formats and field lengths need MET review. Preferences object/size and audit JSON sizes are structural checks, NOT field-level redaction/allowlist.

## Access and constraint gates
All 15 tables have RLS enabled, no policies, no application grants, no schema USAGE for PUBLIC/anon/authenticated/service_role. No new RPC or privileged helper. Explicit revocation prevents accidental grants on these new objects. No Data API configuration changes. Owners/superusers remain privileged; this is a fail-closed schema candidate, not working RBAC or tamper-proof audit. M01.2 adds department/reporting graph cycle and overlapping effective-date checks with concurrency protection, validated timezone/currency/identity lifecycle, allowed status transitions, server-side timestamp/version enforcement; primary assignment policy needs confirmation. M01.3 adds vetted action/scope checks and RLS, controlled transactional write path and explicit grants, not broad access. M01.8 implements audited writer/append-only protections and redaction (before allowing privileged user mutations). No audit actor is fabricated for bootstrap. No public or legacy API grants revoked in this batch. Before activating authenticated mode, retire old writable endpoints in a reviewed cutover migration. Account invitations, grant delegation and last-admin protection are future authorized transactions, not enforced by this DDL alone.

## Verification and local execution
The editing environment has no Supabase CLI, PostgreSQL server/client or Docker; npm registry DNS also failed. SQL has NOT been parsed or executed in PostgreSQL; no database advisor results. The files are review drafts under database/drafts, deliberately outside the auto-apply migration directory. Do not run them on the existing MET project. On a machine with an isolated local Supabase stack, inspect `supabase --version`, `supabase migration new --help`, `supabase db --help` and `psql --version`. Start an isolated local instance according to installed CLI docs. Use an explicit local-only database connection URL, inspect target and preflight first; make sure no actual user or business data. Run:
```sh
psql -X -v ON_ERROR_STOP=1 "$LOCAL_TEST_DATABASE_URL" -f database/drafts/m01-preflight.sql
psql -X -v ON_ERROR_STOP=1 "$LOCAL_TEST_DATABASE_URL" -f database/drafts/m01-foundation.sql
psql -X -v ON_ERROR_STOP=1 "$LOCAL_TEST_DATABASE_URL" -f tests/sql/m01-foundation.test.sql
```
Repeat in separate disposable instance with legacy PR #3 schema installed and empty, comparing old tables/policies/grants/functions and counts before/after. Negative checks: canonical replay fails, partial legacy fails, nonempty legacy and auth users fail, no partial changes. Test transaction rollback; test role privileges with actual authenticated and anonymous tokens after policy work. Generate versioned migration only after SQL verification/advisor review, using installed CLI migration generator and review diff against baseline. Do not manually invent migration timestamp, reset shared instance or replay legacy migration on existing MET. No actual auth invites, environment variables or schema settings changed. Current provider reference: https://supabase.com/docs/guides/api/securing-your-api (grants and RLS are separate); full changelog markdown unavailable in this session. Verify relevant changelog and installed tools before execution.

## Next
Review M01.1 and complete M01.2 validation/hardening on isolated PostgreSQL; then M01.3 scoped RLS. Production and protected staging designation remain pending; do not provision or apply SQL on approval of the draft alone.
