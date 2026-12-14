# M01 staging installation and index optimization

## Managed staging migration record
December 14, 2026. Authorized isolated synthetic staging only; existing MET prototype untouched. M01.1–M01.8 installed from merged commit cc8bd641eb9b4296313845076e0ffd2aa568b4a8, identical to green CI commit 08d2c398742a97777293930e3d937ee8e32decee (run 49250911082). Supabase managed migration runner received the SQL without outer BEGIN/COMMIT wrappers. No cloud credentials in repository; no automatic remote execution.

| Managed migration version | Name |
|---|---|
|20261214092021|m01_01_foundation|
|20261214092034|m01_02_integrity|
|20261214092037|m01_03_rls|
|20261214092039|m01_04_auth_workspaces|
|20261214092051|m01_05_memberships|
|20261214092053|m01_06_people|
|20261214092055|m01_07_roles|
|20261214092059|m01_08_audit|
|20261214093900|m01_10_3_1_fk_indexes|

M01.10.3.1 added four nonunique unfiltered B-tree composite indexes in identity (organization_id first) after inspecting actual FK definitions and existing indexes, no duplicates. The empty staging guard, bounded locks, FK presence and exact index definition checks are included in database/drafts/m01-staging-fk-indexes.sql; apply once, not idempotent, not a production deployment script. Migration succeeded with exact body (outer wrapper omitted for managed runner). Independent catalog checks: 4 valid new indexes, 9 validated FKs across affected tables, all 15 canonical RLS tables, 0 unexpected application write grants, zero Auth users and organizations. Performance advisor: unindexed FK notices 4 -> 0; unused indexes 15 -> 19, intentionally retained pending real workload. Security advisor: 3 intentional default-deny informational findings (user_preferences, relationship_guard, write_guard), no warnings/errors returned. No actual latency gain measured. [Advisor reference](https://supabase.com/docs/guides/observability/advisors?queryGroups=lint&lint=0001_unindexed_foreign_keys).

Future CI runs apply the new draft after M01.8 regression tests, before concurrency and signed access tests, in disposable local stacks only. CI must pass before merging source changes. Cloud staging already has this migration: do not replay. For a populated production database review lock management and concurrent indexes separately; empty-environment guard intentionally stops. Data API restrictions, signup, managed MFA/HTTPS, deployment protection and test account provisioning still pending. No real data or credentials. Supabase changelog was not accessible; index-specific official advisor docs consulted.
