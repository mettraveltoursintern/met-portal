# M01.2 — Database constraints and relationships

**Review candidate, not applied.** Extends M01.1 in the open PR #33. Main already contains merged M00. The original 15 canonical tables remain; one technical lock row in a private schema (met_integrity.relationship_guard) is new. No application role, permission policy, auth endpoint, actual organization or user is activated. Do not run on the existing MET Supabase project. M01.1 and this draft must be reviewed, tested and versioned together before exposure.

## What this batch adds

| Invariant | Mechanism / decision |
|---|---|
| Department hierarchy | Statement-level cycle detection includes multi-row changes and same-organization FK from M01.1 |
| Multiple positions | Same employee may hold different positions concurrently; duplicate overlapping periods for the same employee + position rejected |
| Effective dates | Inclusive business date endpoints, NULL upper bound = open-ended; finite dates; position assignments contained within known employment dates |
| Reporting lines | Contained within both assignment periods; duplicate overlapping assignment-pair edges rejected; self-reporting through another position prohibited |
| Temporal reporting graph | Detect employee-level cycles only when entire cycle overlaps in time. Non-overlapping historical reverse reporting permitted |
| Parent edits | Shortening employment/assignment dates cannot silently invalidate dependent assignments or reporting lines |
| Stable identities | Primary ID, organization, existing assignment employee/position and reporting endpoints cannot be rewritten; correction by new relationship |
| Concurrency | Before-statement guard update, after-statement complete graph validation; one private lock row for all organizations at initial scale |
| Record revisions | Database owns created_at, updated_at, row_version for all 13 mutable canonical tables; every update increments exactly once (including no-op), version predicate required for stale-edit detection |
| Timezone | Validate named timezone against PostgreSQL timezone catalog; PHP/USD/other currency codes remain syntactic only until Finance approves currency master/rounding |
| Auth binding | Profile activation requires provider ID + matching confirmed non-anonymous email; cannot replace an existing provider ID; ended profiles terminal, explicit detach allowed on ending |
| Membership lifecycle | Invited → active/ended; active → suspended/ended; suspended → active/ended; ended terminal. Active requires active organization and confirmed active profile at write time. Existing join/end timestamps immutable; employee binding can be filled if null, not reassigned in place |
| Role grants | Terms immutable after insert, one irreversible server-timestamped revocation; new assignment creates a new row; cancellation of future grant permitted |
| Invitations | Pending on creation; immutable recipient/sender/expiry; terminal outcomes immutable; expiry not premature; acceptance requires matching confirmed active identity, intended employee if supplied, and live expiry; server timestamp for acceptance |
| Access | RLS/default deny retained; all new integrity functions SECURITY INVOKER, private schema, explicit execute revocation; graph/provider checks fail if RLS would filter rows |

### Concurrency and transaction contract
Every INSERT/UPDATE/DELETE on departments, employees, employee_positions and reporting_lines updates a shared technical guard before changing rows. This row is held until the transaction commits or rolls back. The VOLATILE after-statement validator reads the complete graph. At READ COMMITTED its subsequent SQL sees committed changes and its own changes; under REPEATABLE READ / SERIALIZABLE competing guard writes can fail with 40001. Retry the *entire* authorized transaction after a serialization/deadlock error (bounded retries); never silently retry stale revision conflicts. Use a short transaction, no network calls while holding lock. Global serialization is deliberate for MET's initial size: simple correctness over concurrent write throughput. Test performance and consider per-org guard rows in future. Graph path traversal can be expensive for dense graphs; benchmark. Do not bypass triggers, truncate or disable constraints. Related changes must use a valid order (e.g. close reporting lines before shortening assignments). These triggers check integrity, not actor authorization. Future reviewed write path must have complete graph visibility; do not grant direct app roles access to the guard or provider data to make validation pass. The default-deny schema remains untouched.

The intended optimistic update is `UPDATE ... SET ... WHERE organization_id = authorized_org AND id = target AND row_version = expected RETURNING row_version`. Zero rows means conflict or inaccessible/missing record, handled without scope leakage. The trigger does not itself force an expected-version predicate. Future API must do so. Join/end times are currently supplied by the trusted writer when creating/transitioning membership; existing values immutable. Provider email/organization/profile can change independently; retained active membership alone is NOT sufficient proof of access. M01.3/M01.4 must verify live identity, session, active organization/profile/membership, expiry and grants every protected operation. No permission escalation from positions.

### Decisions awaiting MET review
- Primary-position exclusivity not imposed; simultaneous positions are required, primary flag policy unconfirmed. Multiple supervisors allowed unless cycle or duplicate assignment pair. No automatic grant from reporting hierarchy.
- Known employment interval containment, immutable relationship endpoints, inclusive dates, terminal identity states, irrevocable grants and invitation expiry rules are proposed conservative defaults. Rehiring/reactivation of ended identities and data correction workflows need approved explicit procedures; do not silently reuse ended membership.
- No policy for grant delegation, last-admin protection, actual role assignments, employee employment status transitions, invitation delivery/idempotency or provider offboarding yet. Authorization and audited transactions come in M01.3–M01.8. No audit writer or verified log yet; no production-ready claims.
- Timezone names checked against PG catalog, not a curated regional list. Currency code syntax is not ISO validity. Preference field allowlist and full audit redaction remain pending. No changes to legacy public schema, auth configuration or provider triggers.

## Test procedure
In an explicit disposable local Supabase environment only, run preflight and apply M01.1 followed by M01.2. Do not use a cloud/production database URL. The second draft refuses nonempty canonical tables and is not replayable. Run the two regression suites in separate transactions:
```sh
psql -X -v ON_ERROR_STOP=1 "$LOCAL_TEST_DATABASE_URL" -f database/drafts/m01-preflight.sql
psql -X -v ON_ERROR_STOP=1 "$LOCAL_TEST_DATABASE_URL" -f database/drafts/m01-foundation.sql
psql -X -v ON_ERROR_STOP=1 "$LOCAL_TEST_DATABASE_URL" -f database/drafts/m01-integrity.sql
psql -X -v ON_ERROR_STOP=1 "$LOCAL_TEST_DATABASE_URL" -f tests/sql/m01-foundation.test.sql
psql -X -v ON_ERROR_STOP=1 "$LOCAL_TEST_DATABASE_URL" -f tests/sql/m01-integrity.test.sql
```
The latter tests use two temporary synthetic auth.users rows (no real sign-ins, credentials or network calls), rolled back. Confirm current Auth table columns and defaults in isolated stack; if incompatible, adapt fixture to installed provider schema, never weaken verified email checks. Validate both fresh and empty legacy-schema installation; legacy sync trigger may populate account_directory within test transaction, then rollback. Compare catalog/privileges and counts before/after. Verify direct SQL grants for anon/authenticated/service_role remain denied; actual role-token/RPC tests belong to M01.3 onward.

### Two-session concurrency test (manual, disposable only)
Prepare two root departments A and B in synthetic organization CONC_TEST, commit fixture. Open two psql sessions. Session 1: BEGIN; UPDATE core.departments SET parent_id=(SELECT id FROM core.departments WHERE organization_id=... AND code='B') WHERE organization_id=... AND code='A'; leave transaction open. Session 2: BEGIN; set local lock_timeout='30s'; perform opposite B→A update in same org. Session 2 should wait. Commit session 1. Session 2 must reject cycle (23514 at READ COMMITTED), or fail with serialization error (40001 for a stale REPEATABLE READ snapshot) rather than commit both links; rollback. Assert only A→B exists. Repeat after resetting fixture roots; explicitly BEGIN ISOLATION LEVEL REPEATABLE READ and establish both snapshots first. Repeat with two overlapping same-position assignments, reverse reporting edges and concurrent shortening of assignment dates vs new reporting line. Validate final data, remove disposable instance rather than reuse synthetic records. No production test. Test lock waits and deadlocks; never promise these checks passed until executed.

## Verification status
Static checks on source only. PostgreSQL, psql, Supabase CLI and Docker were not present in execution environment. Full Supabase changelog markdown unavailable; reviewed PG17 trigger visibility and transaction isolation documentation: https://www.postgresql.org/docs/17/trigger-datachanges.html and https://www.postgresql.org/docs/17/transaction-iso.html . SQL parsing, actual constraints, concurrency, advisor checks and CLI-generated versioned migration still pending. The source drafts remain outside automatic migration directories. No application/frontend changes, no preview needed. Do not designate existing MET project or apply migrations until staging isolation and approvals are resolved.

Next: [M01.3 scoped read-only RLS draft](m01-rls.md) is now included in this PR. Apply and run M01.1–M01.2 tests before M01.3, then run the new policy regression suite. No actual database access has been enabled. M01.4 follows after isolated validation; do not deploy on draft approval alone.
