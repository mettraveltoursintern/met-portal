# Operational refinement batch 4 — corporate and financial planning

Based on main after merged PR #6. Phase 1 remains paused. No Supabase schema, auth, package dependency, production deployment or secret changes. Use fictional records and public sample URLs only. Browser-local data is not shared or secure.

## Implemented
- Company profile: editable name, tagline, description, mission, vision, brand promise and corporate profile link. Initial fixture retained; unconfirmed mission and vision intentionally blank. Corporate document library reused.
- Accreditations: add/edit sample certificates, issuer, category, issue/expiry dates, custodian and source. Status is calculated against the Manila date (or an explicitly selected as-of date): expired before as-of, expiring soon at 0–30 days, otherwise within entered validity period. Unknown expiry is a separate state. No legal verification or scheduled reminders.
- Brand guidelines: existing palette, typography and identity reference tabs retained. Shared asset library added for brand documents, logo variants, avatar, uniforms and other public sample source links. Original assets remain pending; download/open through the source links. No file upload or invented asset.
- Accounts: editable account type, industry, relationship, contact, status and source. Sales can select a sample account and copy the name. Not organization memberships.
- HQ and contacts: editable public office information, contact directory with optional employee snapshot link, proposed service commitments. Existing headquarters data retained; no real SLA enforcement.
- Budgets: manual usage or linked posted expenses (alternative modes), departmental/errands/project/other categories, period/status filters, template reference, CSV. Linked expenses must match the department and month. Cannot switch to manual or change the matching scope while linked expenses remain; no double counting between manual usage and linked expenses. Existing budgets default to manual.
- Forecasting: one monthly sales forecast per service and one monthly expense forecast per department; compare current matching confirmed/collected sales or posted expenses, show actual minus forecast and percentage, export CSV. Unforecasted scopes not counted in forecast totals.
- Projects: create/edit project records, assign existing sales and expenses explicitly to projects, calculate confirmed sales, direct costs, gross profit, posted operating expense and illustrative operating result. Missing direct costs produce incomplete profit. Period filter and project CSV. No statutory revenue recognition, overhead allocation or actual P&L statements.
- Financial reporting: service/project/month filters, confirmed vs collected sales, quoted pipeline excluded, direct cost completeness, gross profit/margin, posted operating expenses, illustrative operating result and CSV. Budget summary follows month only. Existing local sales, budget and expense keys retained. Payroll unchanged.

## Local QA
```sh
git status
git fetch origin
git switch --track origin/prototype/operational-batch-4
npm ci
npm run dev
```
If branch exists locally, switch to it then git pull --ff-only. Stop server before npm run lint and npm run build.

## QA scenarios
1. Edit company profile; verify reload and missing mission/vision are not invented. Add a sample corporate document link. Add a brand reference in the Asset Library and confirm it is visible in the shared Document Library.
2. Create sample permit, set as-of 2026-12-07. Expiry 2026-12-06 = Expired; 2026-12-07 and 2027-01-06 = Expiring soon; 2027-01-07 = Within validity period. Empty expiry = No expiry entered. Reject reversed issue/expiry dates. Test card/table views and filters.
3. Add and edit fictional account and industry; select account when recording a sale. Edit sample HQ details; create contact from demo employee and service commitment. Verify persistence and no authentication effects.
4. Create linked budget PHP 10000 for a chosen month and department. Record pending expense PHP 3000 linked to it: usage 0. Change to posted: usage 3000, remaining 7000. Edit expense to 4000: remaining 6000. Unlink it: usage 0. Test manual budget mode and verify switching a linked budget with assigned expenses to manual or a different month/department is rejected. Confirm no budget amount is posted to expense totals.
5. Create project; assign confirmed sale PHP 50000 with direct cost PHP 42000 and posted operating expense PHP 3000. Project gross profit 8000, gross margin 16%, illustrative operating result 5000. Pending expenses and quoted sales excluded. Filter by period/project; verify CSV. Link a legacy confirmed sale with unknown cost only after supplying a cost (existing unlinked legacy sales continue showing incomplete overall profit).
6. Use a month/scope with isolated sample records. Forecast sales 60000, actual confirmed sales 50000, variance -10000 and attainment 83.3%. Forecast expense 4000, posted actual 3000, variance -1000. Test duplicate monthly scope validation. Verify updates on changes to posted/confirmed records and CSV export.
7. Compare financial reports against project figures and month-only budgets. Test legacy unknown costs, service and project filters, CSV output and receipt archive. Retest quotation history, vendor/rate/procurement, petty cash, HR forms and training as shared components changed.
8. Check responsive layouts, browser console, npm run lint and npm run build; verify Vercel preview before merge.

## Deferred and known limitations
Source inspection only: full build, lint and live browser testing remain pending. Document links are not real uploads, embedded previews or actual file versioning; asset/download availability depends on provided public source. Accreditation alerts are date-based indicators, not notifications. Corporate wording, forecast scopes, project accounting conventions, service commitments, finance formulas, real department identifiers and recognition/approval rules require MET review. Contact/account snapshots do not auto-sync; quotation integration, expenditure links to approved requests/exhibitions, inventory movement and external systems remain Batch 5 or later. No payroll changes or real data import. LocalStorage cannot enforce authorization, concurrency or audit integrity; do not use for live operations. Reconcile auth PR #3 when Phase 1 resumes.
