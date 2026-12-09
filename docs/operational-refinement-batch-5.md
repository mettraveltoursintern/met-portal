# Operational refinement batch 5 — integration and alignment audit

Based on main after merged PR #7. Phase 1 (authentication and colleague's frontend redesign) remains paused. No production, Supabase, auth, environment or dependency changes. Existing browser-local record keys retained. Fictional records and public sample URLs only.

## New functionality
- Operations Overview (new home at /operations, also Forms & Budgets navigation): calculated quotation, booking, request, employee, order and financial metrics, links to registers and document library. No aggregate recognized sales from quoted-stage records.
- Procurement: save named internal package cost/selling estimates with selected booking IDs/references, additional costs and currency. Quotation editor copies PHP estimates into separate transaction-total and direct-cost fields; client-facing unit price remains manual. Supplier and tariff references and sample account selection. Internal costs/references excluded from PDF and reusable presets.
- Accepted quotation snapshots can seed supplier bookings and booking/proposal/voucher documents. Explicit review remains necessary for dates, guest counts, rate basis, terms and supplier information. Documents/booking associations must match if both chosen. No actual reservation or customer communication.
- Quotation-to-sale handoff: accepted quotation, explicit whole-transaction PHP selling amount and direct cost, active demo employee and date; optionally a confirmed linked supplier booking. Creates one Quoted-stage sale per quotation. Review/confirm/collect only through Sales; never automatically recognized. Editing preserves source IDs. Existing linked quotations cannot be overwritten or removed; duplicate to revise. Downstream values are snapshots, not live prices.
- Liquidation-to-expense: explicitly create one pending operating expense per positive reconciled liquidation; no second cash movement. Settled spend amount locked in linked expense. User must check it is not already entered or classified as direct costs. No automatic posting.
- Purchasing: approved sample purchase/supply request -> sample purchase order linked to existing inventory item and supplier; one active order per request, quantity bounded by requested amount where provided. Save Ordered first, then Received with date; received order locked. Inventory on hand = editable baseline plus received order quantities. Do not include received quantities in baseline again. No issue/return movements, partial receipts or correction policy. A received order can be linked explicitly to one expense; no automatic financial posting.
- Exhibition actual posted expenses calculated by explicit event links; commitments and actual spend remain distinct.
- Optional Performance and Policies: filtered sample CSV exports; unconfirmed creation actions disabled; policy source button leads to document library. No actual evaluation cycles or policy issuance.
- Source audit: original reference PDF page 3 warns that mockup is not evidence of backend schema, live integration, calculations or permissions. The 20 original tabs have corresponding prototype routes; this is a qualitative coverage review using PDF captions and current source, not certification of every visible control or live QA.

## 20-tab reference alignment
| Reference tab / PDF pages | Prototype coverage | Still open |
|---|---|---|
| 01 Overview & Brand (4) | Editable company profile, document references | Verified wording, approved artwork and source documents |
| 02 Accreditations & Permits (5–6) | Editable records, date-derived warnings | Secure uploads, file preview, legal validity and renewal notifications |
| 03 Organizational Chart (7–8) | Employee/position-specific reporting hierarchy, original chart retained | Verified hierarchy, external partners, approved source-file access/enlargement |
| 04 16 Services Offered (9–11) | Reference catalog, editable services, category search, profile/photo links | Approved descriptions, artwork, exact labels and stable shared service IDs |
| 05 Brand Guidelines & Avatar (12–13) | Existing palette/typefaces, shared asset references | Actual approved logos/avatar, downloads and file previews |
| 06 Sister & Major Accounts (14) | Editable fictional accounts; optional sales/quote associations | Verified relationships, agreements and actual contacts |
| 07 Clark HQ & Contacts (15) | Editable public HQ, contacts and service commitments | Validated SLA and staff directory |
| 08 Procurement (16–17) | Booking register, saved estimates, supplier/rate/quotation references, margin comparisons | Confirm SOP, margin policy, tariff basis and exceptions; source booking sheet |
| 09 Vendors & Suppliers (18–19) | Vendor create/edit, commercial terms, expiry and filters | Verified contracts, renewal reminders and approved supplier process |
| 10 Contracted Rates (20–21) | Destination/category/rate/validity filters and source links | Verified tariffs, rate units, currency and synchronization |
| 11 Upcoming Exhibitions (22–23) | Editable event records, commitments and linked posted expense totals | Actual event roadmap and departmental budget governance |
| 12 Manpower & JDs (24–26) | Requisitions, openings, applicants, interviews, job descriptions and employee assignments | Confirm MRF approval/signatories and employment process |
| 13 Employee Training (27–28) | Training programs, batches, waitlists, enrollment and certificates | Actual course resources, TESDA and scholarship rules |
| 14 Inventory, Supplies & PRs (29–31) | Assets, central requests, orders and receipt-derived stock | Full stock ledger, approval signatories, partial deliveries, purchase policy |
| 15 Leave, OT & Petty Cash (32) | Specialized filing, overtime logs, manual balances, cash ledger and liquidation expense handoff | Approved HR rules, accounting conventions, corrections, templates |
| 16 In-Site Filing & Approvals (33) | Shared simulated queue, metadata, return/revision, history | Real identity, approver routing, delegation, notifications, sync |
| 17 Budget & Reports (34) | Budget modes, forecasts, project results, operational report register | Confirm calculation, report cadence, source templates and ownership |
| 19 Booking & Proposal Forms (35) | Three document forms, five quotation types, history, accepted quote handoffs | Approved PDF/templates, official creator and signatory, actual booking process |
| 18 Sales & Handlers (36) | Gross sales/cost/profit, proof link, filters, quote and booking links | Revenue recognition, taxes, refunds, real handlers and sheet sync |
| 20 Cost & Expenses (37–38) | Expense register, receipt references, filters, project/budget/event/order/liquidation links | Secure receipts, actual posting approval, unified entry modal if required |

Other source findings: shell search and new overview are functional; mockup themes, copy codes, specific file-request control and quick-jump behavior require clarification. Existing extra Performance, Policies and Payroll are not separate tabs in the reference; preserve as optional review drafts until MET confirms scope. No automatic Google Sheets/Drive/Canva integration; source documents and sync authority not yet provided. No claim that all buttons, layouts or edge cases are verified. Use the earlier master checklist and this audit to capture stakeholder feedback.

## Local QA
```sh
git status
git fetch origin
git switch --track origin/prototype/operational-batch-5
npm ci
npm run dev
```
If branch exists locally: git switch prototype/operational-batch-5; git pull --ff-only. Stop server before running npm run lint and npm run build.

## QA scenarios
1. Verify / redirects to Operations. Check calculated counts change when adding sample records. Verify navigation and search.
2. In Procurement select a PHP booking (e.g. 8400 cost) plus other cost 0 and selling 10000; save estimate. In quotation builder select account, supplier and tariff, copy estimate. Verify internal totals 10000 and 8400, while client-facing per-pax price remains manually entered. Save accepted sample quote with client and travel dates. Verify PDF and reusable presets exclude internal cost and transaction totals. Existing quote histories and all five types must still work.
3. Create supplier booking referencing accepted quote; enter required supplier, pax, cost and other details manually, set sample status Confirmed. Create booking document referencing quote and matching booking; reject mismatched booking association. Preview PDF, ensure review watermark and no internal reference IDs or direct costs. Try editing/removing linked quote: rejected; duplicate to revise.
4. Operations -> Quotation to sale: select accepted quote, optional confirmed linked booking, active sample handler and date. Create quoted-stage sale. Duplicate handoff rejected. Sales edit must retain source IDs; switch to Confirmed and verify 1600 gross profit, 16% margin for isolated record. Quoted stage excluded from confirmed totals. Missing total/cost prevents handoff.
5. Petty cash: opening 5000, disbursement 1000, returned 200, liquidate 800. In hub create pending expense 800 once; cash balance remains 4200, posted reports unchanged. Edit expense category and status to posted, verify totals change once. Attempt amount change on linked expense: rejected.
6. File and approve office supply request for two units. Create sample PO with existing inventory item baseline 5, save Ordered; stock remains 5. Record receipt date and set Received; stock becomes 7, including after reload. Reject duplicate active request order, over-request quantities and changes to received orders. Link one received order to an operating expense if appropriate; duplicate order link rejected. No real purchasing or payment.
7. Exhibition budget 10000, commitment 3000; link posted expense 2000 and pending expense 500. Actual 2000, remaining vs actual 8000, remaining vs commitments 7000. No double subtraction. Verify project and budget filters still work.
8. Verify optional Performance/Policies export; unconfirmed creation controls disabled; document link opens shared library. Retest previous batches, mobile layout, browser console, lint/build and Vercel preview.

## Limits
No build, lint, executable browser tests or multiuser concurrency tests performed by connector; source presence checks only. The hub and new home route are proposed review choices. Copy/link actions are not database foreign keys, real approvals or transactional guarantees; localStorage is editable, not an audit trail. Duplicate checks protect explicit links in a single-browser workflow, not independently entered duplicate expenses or sales. No actual company data, secure file upload, real integrations, notification, official accounting, payroll or production rollout. Do not merge until local QA/build pass. Reconcile overlapping auth PR #3 when Phase 1 resumes.
