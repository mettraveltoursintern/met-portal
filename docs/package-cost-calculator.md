# Cost & Pricing Calculator — local QA

Source: MET PACKAGE COST & PRICING COMPUTATION (2).xlsx, supplied TypeScript reference.
Scope: internal review prototype, no genuine supplier rates/client data, actual approval, accounting, FX service or backend changes. Use the existing compact tabs and browser-local demo stores.

## Implementation and decisions
- Single calculator supports PHP and USD, five cost categories, editable rows and unit selling rounded to cents before multiplying by quantity. Grand totals sum all actual rows once. Markup is profit/cost, gross margin profit/selling.
- Validate positive whole pax, positive finite quantities, nonnegative finite costs/markups, positive USD FX, valid floors/tax percentages, duplicate item IDs and repeated booking totals. Invalid/incomplete rows withhold package results. Input upper bounds protect currency calculations.
- USD FX is manually entered with source/as-of note, not a live rate. Currency changes clear unit costs and linked rate/booking references rather than silently converting. PHP needs no FX. Converted package and per-pax amounts are rounded separately; the whole-package total is authoritative for illustrative payment schedule. Tax/service is configurable (17% default), not tax advice.
- Matrix benchmark is applied to new manual rows by segment; apply segment markups explicitly to existing rows. Seasonal adjustment ranges are guidance, not automatically applied. Scenario selects suggested floor; floor may be changed. Check selected floor before 14/18% labels. Category gross-margin floors and blended targets are references. Volume-tender transfer below 10% is blocked per workbook; other below-floor estimate transfers explicitly warn and require user confirmation. No true approval or quote release.
- Save named immutable costing snapshots with dates, metadata, line inputs, result, FX and settlement basis. Copy/revise creates new snapshot; reuse item template clears client/FX/cost/link data. Original snapshots and transferred estimates remain unchanged.
- Import active matching-currency contracted rates as locked net cost with quantity manually entered; review validity and rate unit. Import matching-currency noncancelled booking totals once, as locked quantity 1. Delete linked line and add manual item to override; no automatic FX across source currencies or source verification.
- Existing Procurement quick estimate remains. Explicit saved costing transfer creates one base pre-tax PHP estimate per snapshot in existing estimate library. In Quotation Builder select estimate for internal whole-package totals; optionally copy pre-tax retail per-passenger amount for tour/ticketing only. All other rate bases manual. No supplier cost or markup exposed in client PDF; verify regression. No automatic sales, bookings, payments or financial posting.
- Payment schedule is illustrative 30/40/30 with dates from workbook; final installment absorbs cent rounding. Base or tax-inclusive PHP whole-package total selectable. Late milestones and rush terms require manual review. No new client proposal PDF template, automatic approval workflow, or database migration yet.

## Local test commands
From repo root, after npm ci:
```sh
node --test tests/package-pricing.test.cjs
npm run build
npm run dev
```
Run lint separately. Vercel build limit remains; no manual deployment required.

## Manual QA
1. Navigation: Sourcing & Events > Cost & Pricing Calculator, search, mobile overflow, category filters/counts and row edits. Add and remove rows.
2. PHP workbook test: 100 pax, tax/service 17%, floor 12%. Accommodation: 100 x 499 at 15%; tours: 1 x 12000 at 15%, 1 x 5000 at 15%. Expect cost 66,900; selling 76,935; profit 10,035; markup 15%; margin 13.043478%; per pax 769.35; inclusive per pax 900.14; inclusive whole package 90,013.95.
3. USD workbook test (25 items in automated suite): 25 pax, FX 64.2155, tax/service 17%, floor 12%. Corrected cost 52,950 USD; selling 57,108.75 USD; profit 4,158.75 USD; margin 7.282159%; PHP package cost 3,400,210.73; selling 3,667,266.94; base per pax 146,690.68; inclusive per pax 171,628.10; inclusive package 4,290,702.32 PHP. Original workbook double-counts Wi-Fi/travel kits; do not reproduce. No live FX claim.
4. Raise domestic floor to 18%; must be below floor, even if margin reaches standard tier in other tests. Check matrix/season advice, tax adjustments, zero/blank/negative/invalid inputs, duplicate booking prevention and currency switch prompt. Try zero selling and empty drafts.
5. Create fictional account/rate/booking; copy matching-currency net rate, enter correct quantity; verify source and validity, linked costs read-only. Import whole booking once; verify duplicate disabled and quantity 1. Currency change clears old values.
6. Save, reload, copy/revise and reuse template. Verify original history and FX persist. Try copying same saved estimate twice; duplicate rejected. Below-floor warning, volume-tender hard floor.
7. Select transferred estimate in Quotation Builder, verify internal totals are pre-tax and separate from unit price. Explicitly copy base per-pax retail for tour/ticketing. Check PDF excludes supplier net costs, markups and internal refs. Preserve prior estimates and five quotation types.
8. Enter confirmation and departure dates, compare 30/40/30 payment amounts, sum to selected package amount, and inspect past-due warnings. Verify build, browser console and previous operational workflows, especially accreditation date fix and compact tabs.

## Verification limits
Workbook values independently recalculated; repository source checks completed. Automated suite and full Next.js build must be executed locally against branch. No browser QA, successful Vercel preview, production rollout or actual company pricing approval claimed.
