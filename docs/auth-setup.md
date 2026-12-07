# MET authentication foundation — setup and review

**Do not merge before configuration, dependency lockfile regeneration and tests.** The previous public demo remains unchanged on main. The new branch fails closed when authentication settings are missing. MET Dashboard Supabase project is created and connected; schema and authentication settings are not yet applied.

## 1. MET-owned infrastructure
Create a dedicated Supabase project in a company-owned organization (Singapore region is a reasonable starting point; confirm costs and region). Do not reuse personal or unrelated projects. In Authentication settings, disable public signups and anonymous sign-ins, use email/password, enforce strong passwords (at least 12 characters), configure SMTP and redirect allowlists. Create the initial MET-approved owner in Authentication > Users with a verified email and password set securely; do not share credentials in chat or source control.

Run database/auth-foundation.sql in the new project SQL editor after reviewing it. Then run the separately commented bootstrap query with the actual owner UUID and display name. It creates one organization and owner membership; repeat only for a new explicitly authorized organization. Owner transfer, organization creation UI and detailed capability policies are not included yet.

## 2. Environment variables (local and Vercel preview)
Set these through Vercel Project Settings > Environment Variables and local .env.local (never commit .env.local):
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
- SUPABASE_SECRET_KEY (server-only Supabase secret key; do not use NEXT_PUBLIC prefix)
- MET_APP_URL (absolute URL for the approved test environment; use HTTPS when deployed)

For invitation testing, whitelist that origin's /auth/confirm URL in Supabase Auth redirect settings. Edit the Invite user email template so the link is:
<a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}">Accept your MET Portal invitation</a>
The application supplies an exact /auth/confirm redirect URL. The recipient explicitly confirms the token via a form and chooses a password. Configure custom SMTP before inviting staff; test with a controlled email first. For an existing auth account the owner can attach that account by email without sending an invitation. No public signup or global account enumeration UI. Password recovery is administrator-managed in this draft; self-service recovery and MFA remain future work.

## 3. Build and review
```sh
git fetch origin
git switch prototype/auth-foundation
git pull --ff-only origin prototype/auth-foundation
npm install
git add package-lock.json
git commit -m "Lock Supabase authentication dependencies"
git push origin prototype/auth-foundation
npm run lint
npm run build
npm run dev
```
The package manifest pins SDK versions; npm registry access was unavailable in the connector environment, so package-lock.json has NOT been regenerated. Review compatibility, advisories, and lockfile before merging. The runtime uses the standard Supabase SSR library and Next.js proxy with cacheComponents disabled; verify current dependency requirements. Use Node 22+ supported by the SDK and deployment platform.

## 4. Test cases (required)
- Anonymous visit to / and /settings/team redirects to login, including deep links; configuration missing fails closed.
- Invalid credentials rejected; sign in / sign out work; sessions refresh on navigation and reload; no tokens or secrets appear in browser logs.
- Authenticated account with no active membership gets /access, not dashboard.
- Owner creates and renames a position, invites a test user, assigns multiple positions, removes one position while preserving others, edits name, deactivates/reactivates member.
- Invite email works end-to-end, including password choice and password-based re-login; expired token rejected.
- Existing account may join a second organization. Switching selects only verified memberships.
- With two separate organizations and users, test database RLS directly using each user's token. Neither user can read another organization's records, change role/owner, or assign cross-organization positions. Member cannot add/edit users or positions. Owner cannot deactivate self. Deactivated membership loses access on next request. Verify direct server-action calls cannot bypass authorization.
- Verify quoted PDF creator matches active membership. Approver remains unconfirmed sample, not recorded approval.
- Test CSV, sample quotation libraries, local draft namespace separation. Existing legacy browser demo data is not migrated; namespaced localStorage is convenience, NOT a security boundary or shared database. Do not enter confidential content in any demo module.
- Run Supabase security advisors after applying SQL and address findings. Review Vercel preview protection. Verify session behavior and server-action authorization with a second browser.
- Promote only after tests and MET approves scope. Current operational fixtures remain public-in-bundle synthetic data; detailed module permissions, real HR/financial records, and shared tenant data are not implemented.

## Design choices
Accounts are global, memberships and positions are per organization, and a position never grants owner access. MET confirmed employees can hold multiple simultaneous positions. The membership_positions join table supports zero or more positions per membership, with composite foreign keys preventing cross-organization assignments. Add/edit membership and its assignments are atomic invoker RPC operations, subject to RLS. Test duplicate prevention and rollback on invalid assignments. Initial access levels: owner/member; only the owner manages the workspace directory. Initial organization bootstrap is admin-only SQL. More granular permission rules and ownership transfer await MET. New users are invited by email, and the service key is used only by server code after a verified owner check. Membership writes use RLS as a second authorization boundary. Invitation and membership writes are separate; if membership insertion fails after invitation, retry adding the now-existing account. No actual users invited or infrastructure altered during implementation.
