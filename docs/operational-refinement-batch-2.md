# Operational refinement batch 2 — local QA
Phase 1 is on hold. Based on merged PR #4. Changes are browser-local review prototypes, not a real shared operational database. No authentication, Supabase, production deployment or dependency changes. Only fictional data and public sample links.

## Implemented
- Vendors: fix inert Add Vendor button; create/edit, account code uniqueness, category, contacts, coverage, percentage vs other terms, rating, expiry, status and accreditation link; table/card views and filtered KPIs.
- Contracted rates: create/edit, optional vendor association, destination, hotel tier, room/package, dates, rates, currency, basis, inclusions and tariff links. Gross margin uses selling price as denominator. No automatic FX or live rate synchronization.
- Procurement: create/edit booking records, supplier picker, optional rate snapshot, quantity and editable agreed total, service/status/currency filters. Cost estimator selects bookings in one currency with other costs and selling price. 12% floor and 14% target are reference comparisons only, not policy enforcement. Source resources can be added to existing document library.
- Exhibitions: create/edit, date validation, year/quarter/scope/status filters, team, venue, booth, source link, PHP budget and commitment variance, table/cards. No budget/expense posting.
- Petty cash: append-only demo movements, date-ordered running balance, opening fund, replenishment, disbursement, returned cash, optional links to approved sample requests, liquidation reconciles spent plus returned cash. Liquidation does not post expenses or move cash. No production accounting. Ledger entries are not editable in this prototype; correction/reversal policy requires MET approval.
- Booking & Proposal Forms: proposed fields and local save/edit for partner booking, immigration/visa proposal and confirmation voucher. Optional copy of supplier booking values. Print / Save PDF via browser preview; marked review draft, not a real reservation, confirmation or approved quotation.

## Local testing
```sh
git status
git fetch origin
git switch --track origin/prototype/operational-batch-2
npm ci
npm run dev
```
If local branch exists, switch to it and run git pull --ff-only. Stop dev server before running npm run lint and npm run build.

## QA
- Vendors: click Add Vendor, enter fictional code and name, choose category, commission arrangement and status, save; verify counts, search, table/card, editing and reload. Reject duplicate code and percentage outside 0–100.
- Rates: add a rate for the new vendor, verify copied name/category, destination filter, net PHP 4200 and selling PHP 5000 gives 16% gross margin. Test reversed validity dates, currency, links and reload.
- Procurement: add booking, select vendor/rate, quantity 2 yields PHP 8400 from net 4200. Verify edited agreed amount persists. In calculator select that booking alone and enter selling 10000, other cost 0: profit 1600, margin 16%. Test lower margin comparison and different currencies. Verify changing vendor clears selected rate. No real supplier actions.
- Exhibitions: add event with 10000 budget and 3000 committed: remaining 7000. Verify year/quarter/status filters and card view; reject reversed dates and duplicate code.
- Petty cash: opening fund 5000, disbursement 1000, returned cash 200, then liquidate 800. Balance 4200; liquidation does not change it. Test rejecting overdraft, duplicate linked disbursement, mismatched settlement, and excessive returns. File and approve fictional request in Forms, then verify optional link in ledger. No real approval.
- Documents: save one of each type, reopen/edit, copy supplier booking values, print preview and save as PDF; verify draft label and no confidential data.
- Test mobile layout, keyboard navigation and reload. Run lint and production build. Review source changes and Vercel preview before merging.

## Pending
Actual secure storage/attachments, reminders, confirmed contract and margin rules, currency conversion, official templates and print design, links to quotation snapshots and authoritative booking/sales/financial records, integration with budgets and expenses, full HR and reports, actual data migration and role enforcement. New shared registers retain existing seed data but use simplified layouts until colleague design arrives. Some legacy fields (e.g., rate destination) remain blank rather than inventing values. Source checks only; no executable lint/build/browser QA performed.
