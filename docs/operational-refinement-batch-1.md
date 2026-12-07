# Operational refinement batch 1 — review prototype

Phase 1 (authentication, organization permissions and frontend redesign) remains on hold. This branch starts from main, not the authentication branch. No Supabase tables, environment variables, secrets or production deployments were changed. Use fictional inputs and public sample URLs only; all mutable records are browser-local and are not authoritative or secure.

## Included
- Phase 2: service catalog names aligned to the mockup, pp. 9–11 (categories proposed, descriptions/assets pending approval); create/edit/archive/restore, search, category filters, card/table views, public profile/photo links. Department master records with create/edit/archive/restore; active options reused by budget, expense and request forms. Document reference library with search, grouping, custodian, external HTTPS links, archive/restore, link revision history. Actual file previews, uploads, per-record attachments, private storage, real versions and permissions deferred.
- Phase 3: existing five quotation types retained. Save editable snapshots, search and filter history, duplicate with fresh reference/issue date, delete local snapshots, proposed demo status tracking. PDF layout and reusable presets remain unchanged. Booking forms, visa proposals, confirmation vouchers, integration with clients/rates, confirmed approver and actual creator identity remain pending.
- Phase 4: generic sample request forms for purchase, petty cash, leave, overtime, official business, liquidation and other existing directory categories; queue counts, filters, simulated approval/return/rejection, timestamped review notes, revision/resubmission. All viewers can simulate both sides; never use for real approvals. Type-specific fields, routing, approval permissions, linked asset and ledger operations remain pending.
- Phase 6: sales entries include gross sales, cost of sales, proof link, profit/margin, transaction count and period/service/handler filters (pp. 36,38). Unknown legacy cost is not assumed zero; aggregate profit is incomplete until costs are filled. Sales category options are drawn from catalog; historical labels are preserved. Expense register supports sample create/edit, receipts by public link, receipt-only filter, period/category/status filters, posted and pending totals (p.37). Reports read shared local sales, expenses and budgets; cost of sales is not subtracted twice. Financial recognition rules remain provisional.

## Remaining batches
- Phase 2: secure file storage and full document integration, shared database master records.
- Phase 3: partner booking, visa proposals, confirmation vouchers, PDF polish, quote relationships.
- Phase 4: petty cash ledger, liquidation records, purchase request/leave/overtime module integration, type-specific forms and validated business rules.
- Phase 5: procurement, vendor, tariff, and exhibition management.
- Phase 6: budget/forecast and project P&L refinement, transaction evidence uploads, validated accounting, official reports.
- Phase 7: manpower requisitions, job descriptions, training, inventory, organizational chart and operational reports.
- Phase 8: integration and migration planning; test and secure rollout after Phase 1.
- Phase 1: resume when new design is ready; rebase or reconcile auth PR #3 (overlapping quotation builder, nav, presentation modules); local data namespaces are not a security boundary. Do not import real company records until backend authorization is tested.

## Test before merge
Run npm ci, npm run lint and npm run build; verify preview deployment and mobile layouts. Source edits were made using GitHub connector; no executable build/browser testing has been performed.
1. Catalog: verify 16 initial entries, create/edit/archive/restore with fictional record, reload, category search and public link validation. Verify active service option in new sale and expense.
2. Departments: add a fictional department, verify it is available in budget, request, expense forms. Archived options excluded for new records, existing labels retained.
3. Documents: add fictional public HTTPS reference, change its URL, check revision link history, archive/restore, reload. Reject javascript and non-HTTPS URLs. Never enter confidential links.
4. Quotations: save each of five service forms, reload, open/edit, update one snapshot, duplicate with cleared reference and issue date, test search and filters, remove local sample. Verify browser PDF and separate library presets. Test service switches and blank/sample/preset replacement without overwriting the previous saved record.
5. Requests: submit fictional purchase/leave/overtime requests, check queue counters, return with note, revise/resubmit, approve/reject in simulation, verify history and reload. No actual notification or financial posting.
6. Sales: create confirmed sample sale of PHP 50000 and cost PHP 42000; verify PHP 8000 gross profit and 16% margin for isolated filter. Verify quoted pipeline excluded from aggregate, legacy costs unknown, proof link validation, export and reports. Edit and reload.
7. Expenses: create sample pending expense, verify excluded from posted reports, change to posted and check reports, filter receipt archive; confirm service and department choices; reload.
8. Verify main stays unchanged until approved. No real operational data or business approvals in the prototype.
