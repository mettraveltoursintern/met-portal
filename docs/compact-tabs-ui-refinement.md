# Compact tabs UI refinement — QA checklist

Based on main after merged Batch 5. This is the targeted refinement approved after the 21-page UI audit, not the colleague's full frontend redesign. No authentication, database, dependency, deployment or record storage changes.

## Design rules
- Horizontal transparent tabs, fuchsia underline on active selection, neutral small counts beside labels, horizontal overflow on narrow screens, keyboard focus indicator.
- Counts represent actual records; status filters work with the other search and filter inputs. Do not display fake selectable tabs for financial totals. Non-filterable money, averages and calculation summaries remain compact inline label/value text.
- Preserve useful charts, forms, table/card record views, document/brand previews and existing action buttons. Do not strip meaningful containers indiscriminately.
- Shared CompactTabs and InlineMetrics replace the two previous large metric-card implementations. Shared HR Tools Tabs uses the same compact navigation. DemoRegister status/stage filters use counted tabs on all consuming registers (including a few additional pages outside the original 21); optional quick filters support multiple positions and low stock. Counts are computed from other active search/category filters, without narrowing to the selected status.
- Forms directory is a compact table instead of separate request-type boxes. Expenses receipt archive is a mutually exclusive tab alongside All, Pending and Posted; the same receipt records remain accessible, but the prior simultaneous status + archive combination is no longer offered by the tab strip. Financial reports use Sales, Profitability, Expenses and Budgets views; CSV remains the existing full filtered export. Petty cash uses cash ledger, cash-in, cash-out, unliquidated and liquidation tabs, preserving chronological running balances computed from the full ledger.
- Existing approved tab styling in Policies, Performance and Brand Guidelines remains intact.
- Restored the pre-existing SettingsDraft workshop export from Batch 3 because the current settings route imported it but Batch 4 accidentally removed the implementation. No authentication or real permissions changed.

## Scope: all 21 originally identified routes
| Route | Refinement |
|---|---|
| /corporate/accreditations | Validity status count tabs, including zero-count statuses |
| /sourcing/procurement | Booking status count tabs; inline package costing and summaries |
| /sourcing/vendors | Supplier status count tabs and inline averages |
| /sourcing/exhibitions | Status tabs and inline financial values |
| /hr/employees | All/status/multiple-position filters with counts |
| /hr/recruitment | Counted section and status tabs, compact headcount summaries |
| /hr/attendance | Counted section and attendance status tabs, inline overtime summary |
| /hr/petty-cash | Cash movement and liquidation tabs, inline financial totals |
| /hr/training | Counted program/batch/enrollment/certificate sections, progress filters and inline summary |
| /hr/inventory | Inventory/request count tabs, low-stock filter, inline stock and value |
| /operations | Counted handoff sections, inline operational figures |
| /forms | Section/status tabs, compact form directory |
| /budgets | Counted section/status tabs, compact allocations and forecasts |
| /operational-reports | Directory/filing counts and report status tabs |
| /financials/payroll | Counted payroll statuses and inline pay figures |
| /financials/expenses | All/Pending/Posted/Receipt archive tabs, inline expense totals |
| /financials/reports | Sales/Profitability/Expenses/Budgets report views and compact totals |
| /financials/sales | Counted sales statuses and inline financial summaries |
| /network/contacts | Underline section navigation with contact/commitment counts |
| /quotation-draft | Underline builder/library/history sections and counted history statuses |
| /booking-documents | Underline document-type tabs with counts |

## Local QA
```sh
git status
git fetch origin
git switch --track origin/ui/compact-tabs-refinement
npm ci
npm run dev
```
If already local, switch to ui/compact-tabs-refinement and git pull --ff-only. Stop server before npm run lint and npm run build.

1. Visit each route above on desktop and narrow viewport. Verify no oversized metric-card grids; selected tab underline, adjacent count, visible focus, scrolling without whole-page overflow. Confirm original record cards, PDF and tables still work.
2. Forms: create, return, approve and reject fictional requests; counts update and status tabs filter the table. Search/type filters update counts across statuses. Check form directory and approval actions.
3. Employees: All/Active/On Leave/Inactive/Multiple Positions tabs filter expected records. Inventory: low-stock counts use baseline plus received quantity. Verify zero-count tabs.
4. Petty cash: record opening 5000, disbursement 1000, return 200, liquidation 800; balance 4200. Switch ledger/cash in/out/unliquidated/liquidations tabs; verify balance column uses full chronology, not just visible subset.
5. Sales, budgets, payroll, procurement, vendors, accreditation, exhibitions and forecasts: change filters; verify badge counts and monetary summaries correspond to selected records, preserving prior formulas.
6. Expenses: test All/Pending/Posted/Receipt archive, receipt link filtering, and posted/pending totals. Financial Reports: visit all four views, compare prior figures and export. Budget summary remains month-only.
7. Recruitment, attendance, training, inventory, operations, contacts, reports, quotations and booking documents: create/edit sample records and check section counts after save and reload. Confirm unsaved-change prompts in shared section navigation and booking forms. Verify previously implemented handoffs, quote PDF and document previews.
8. Settings Directory: confirm prior role workshop opens, checkboxes, CSV and reset; no real permissions changed.
9. Regression-test earlier batches, inspect browser console, run lint/build and review Vercel preview before merge.

## Limitations
Source inspection and source presence checks only. No executable build, lint, screenshot/browser QA or visual verification performed via the repository connector. All counts/figures use existing browser-local demo stores; real data or approvals must not be entered. The exact grouping and inline metrics treatment are proposed layout decisions based on the approved compact-tab style. Full frontend redesign and secure authentication remain paused.
