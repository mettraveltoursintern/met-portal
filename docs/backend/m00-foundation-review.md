# M00 — Backend foundation reconciliation
Date: 2026-12-14 (Asia/Manila). Approved planning baseline: MET Executive OS Database Infrastructure Blueprint v0.2, as approved by Lance. Source main: ce28fd687b8c39da738eccf166e4b90d7086f280. Scope: preparation and read-only audit. No SQL DDL, authentication user, provider setting, production deployment or application change authorized in this batch.

## Executive findings
- The selected MET-owned-account connection lists an existing **MET Dashboard** Supabase project in ap-southeast-1 (Singapore), PostgreSQL 17, healthy according to provider metadata. Do not create a duplicate or treat it as production without ownership/environment confirmation.
- Read-only catalog inspection and exact COUNT queries returned five legacy application tables in public: organizations, positions, memberships, membership_positions, account_directory, each with zero rows; auth.users also zero. All five have RLS enabled. Recorded migration: 20261207065237 auth_foundation_multi_position. No core/identity/docs/platform business tables were returned by the scoped catalog inspection. This contradicts the old PR description's claim no project existed and proves the legacy migration is already applied. Counts are point-in-time; repeat before any change. RLS enabled does not prove correct authorization.
- Main contains Next.js 16.5.0/React 19.3.1 and no Supabase SDK. GitHub Pages export is conditional; keep public demo synthetic and protected runtime separate.
- PR #3 remains open, unmerged at a8aaa2a9aced582bf4e2c736de70db034fba9f46, based on b5a0322012b108ad2c7956b5767c267a2100188e. Reviewed 22 changed file names and the core SQL, server/action/proxy/config/login invitation flows, layout and setup documentation. Not a full execution or line-by-line review of every UI diff.
- Main has 41 dashboard page files. The inventory reads all 41 plus 30 selected source model/component files, in five linked inventories below. These are lexical source extracts, not yet a complete validated field/type/constraint inventory of every nested component.
- Quotation producer key is met-demo-quotation-history-v1 while portal-index uses met-quotation-history-v1. Both search and shared record-diff logging are affected. Fix with targeted regression test before migration; intentionally no runtime code edits in this docs-only PR.
- Gantt workspace envelope met-demo-project-workspace-v1 is not an array store; milestone, same-project graph, revision, progress and reporting must be preserved. Finance projects must map explicitly to canonical project IDs. Quotation images use separate IndexedDB; do not auto-import any local data. AI knowledge and tickets are simulated.

## PR #3 assessment
| Area | Reusable design | Required correction / verification |
|---|---|---|
| Auth server client | Cookie-based SSR, server-only clients | Check installed Next.js docs and current Supabase SSR guidance; verify claims/session and current membership at every protected operation. Regenerate lockfile, confirm SDK versions, lint/build. |
| Proxy | Refresh session cookies, deny anonymous/missing membership | Proxy is not sole authorization; current docs recommend verified getClaims for SSR. Confirm getUser/current-session validation for sensitive operations, private no-store, redirect behavior. Reconcile current route groups; old src/app/login and current src/app/(auth)/login target the same URL. |
| Membership | Scoped active memberships and composite position FKs | Replace owner/member binary privileges with canonical membership ID and roles/grants; employee separate from login. No implicit owner access to business records. |
| Departments and positions | Multiple simultaneous positions, no automatic role elevation | Replace department free text and membership_positions with core.departments and effective-dated employee_positions; manual mapping. |
| Existing SQL | RLS, constrained column grants, invoker RPC transaction pattern, private fixed-search-path helpers | Existing public tables and legacy policies match the earlier design, not new schema. Cascading auth/user/org deletion conflicts with preservation of historical identities. No direct unreviewed schema replay. |
| Account directory and invite | Server-only provisioning after owner check | Avoid global account enumeration and client-supplied membership email/identity; old RPC accepts email text, direct table grants can bypass application audit. Verify provider identity, explicit employee binding, idempotency and invited-to-active transition. Invite + membership are separate external/DB operations; reconcile failure safely. |
| Team mutations | Position assignment changes atomic in old RPC | New permission and scope checks at DB boundary, expected revision, audit in transaction, no role escalation; reject stale changes. |
| Password/recovery | Explicit invite confirmation, no public signup desired | Confirm token URL logging/referrer, recovery/MFA policy, role revocation, session expiry and sign-out error handling. Auth session after invite must not imply completed onboarding. |
| Runtime merge | Dynamic server-capable deploy | Build from current main and selectively port reviewed patterns. Do not merge stale PR #3 wholesale; preserve Gantt, AI, Quick Search, reference images and current layout. |
| Tests | Setup checklist useful | No authenticated browser/SQL-policy tests or lockfile verification in PR #3 established. Run actual negative tests in isolated staging. |

## Live legacy crosswalk
| Existing table | Canonical target | Handling |
|---|---|---|
| public.organizations | core.organizations | Preserve verified UUID if approved; add unique code, legal/display names, timezone, currency, status. No fabricated org metadata. |
| public.positions | core.positions + core.departments | Normalize approved department codes, preserve ID crosswalk. |
| public.memberships | identity.user_profiles + identity.memberships + identity.role_grants | Separate auth UUID, stable membership and optional employee. Never automatically grant full privileges to old owner/member. |
| public.membership_positions | core.employee_positions | Resolve employee first, preserve approved assignment interval, allow multiple. |
| public.account_directory | identity.user_profiles / provider-managed account lookup | No global account directory exposed; auth provider is identity source. |
| met_private helper functions + public RPCs | Restricted internal permission helpers / reviewed API RPCs | Do not reuse without security review; legacy grants/objects must not become alternate write path. |
Repeat counts, snapshot definitions, grants, migration history, dependencies, Auth config and backups; test transition on isolated clone/local first. Create additive canonical schemas, no drop/truncate/reset or forced reimport. Keep legacy objects untouched until explicit cutover review; revoke obsolete client mutation paths in a tested, approved migration. If data appears, stop and reconcile. Production restore and legacy cleanup require separate approval.

## Inventory and schema reconciliation
- [Shared models and storage keys](m00-model-inventory.md)
- [Routes A](m00-routes-a.md), [B](m00-routes-b.md), [C](m00-routes-c.md)
- [Secondary components and store keys](m00-secondary-inventory.md)
- [Permission matrix draft](m00-permission-matrix.md)
- [M01 first migration specification and environment setup](m01-foundation-spec.md)

| Domain | Canonical target | Preserve / unresolved |
|---|---|---|
| Corporate, Network, Services, master data | core.*, docs.* | stable department, employee, service, party IDs; classify documents and confirm canonical mappings |
| HR / employee directory | core.employees/positions/employee_positions; hr.* | shared IDs, candidate/leave/payroll policy deferred; no direct public profiles |
| Gantt and financial projects | projects.projects, tasks, task_categories, task_dependencies/events | single project identity, optional task/finance capabilities, milestone, graph validation, no name-based merging |
| Requests / approval simulations | ops.requests, revisions, steps, events | confirm actual routing and thresholds, no demo approval import |
| Vendors/rates/costings | core.parties, travel.rates/versions/costings/items/estimates | exact decimal, source versions, approved currencies |
| Quotes, images, booking docs | travel.quotations/versions/images/booking_documents, docs.files | 8 service schemas, payload version, reference-gallery layout/title/caption/include/order, legacy vehicle photo support |
| Procurement / inventory | travel.supplier_bookings, inventory.* | receipts/stock movement and source consistency |
| Finance / reports | finance.*, reports.* | explicit recognition/collection/posting, project link, no double counting, deferred payroll |
| Global search/audit | platform.* | fix key mismatch; permissions before metadata, no demo logs imported |
| AI and support | assistant.*, support.* | approved versioned RAG, ACL before retrieval, no chat persistence by default |
| Preferences / local drafts | identity.user_preferences for approved preferences only | no local role, auth session, browser backup or operational draft promoted as verified data |

## Decisions and gates
Architecture and Supabase direction approved by Lance; MET's actual policies, environment designation, billing authority and operational ownership remain pending. Current data counts remove a migration obstacle but are not authorization to delete anything. M00 delivers source inventory, compatibility assessment, draft permission matrix and first migration design. The complete field-level crosswalk, all nested form types/defaults and current provider changelog scan remain incomplete; finish relevant domain crosswalk before each migration, M01 first. Full changelog markdown endpoint inaccessible; current official SSR and Data API docs and the explicit opt-in Data API changelog entry reviewed. No automated tests or live policy verification executed; docs-only PR does not require a new UI preview. Do not mark M01 or production ready.

Sources: https://github.com/mettraveltoursintern/met-portal/tree/ce28fd687b8c39da738eccf166e4b90d7086f280, https://github.com/mettraveltoursintern/met-portal/pull/3, approved blueprint v0.2 and its source documents, read-only MET Supabase metadata/catalog/counts on 2026-12-14; https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs&queryGroups=framework&router=app ; https://supabase.com/docs/guides/api/securing-your-api ; https://supabase.com/docs/guides/database/postgres/row-level-security ; https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically .
