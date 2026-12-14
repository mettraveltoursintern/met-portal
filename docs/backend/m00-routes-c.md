# M00 — Route inventory C

Baseline `ce28fd687b8c39da738eccf166e4b90d7086f280`. 13 of 41 dashboard page files inspected in this batch. Lexical candidates; imported panels, computed and nested fields need manual expansion. No fixture values included.

## `src/app/(dashboard)/operational-reports/page.tsx`

- Hooks: useDemoRecords, useDepartmentOptions, useDirectory, useEmployees, useReports
- Field tokens: date, department, employeeId, followup, frequency, owner, purpose, reference, source, status, summary, title, type
- Selected record/form properties: none directly
- Data imports: @/components/data/DemoRegister, @/components/data/HrTools, @/components/data/OperationalDraft.module.css, @/components/data/StatusBadge, @/lib/demo/hr, @/lib/demo/records

## `src/app/(dashboard)/operations/page.tsx`

- Hooks: useAccounts, useAssets, useBookings, useCashEntries, useDemoExpenses, useDepartmentOptions, useEmployees, useExhibitions, useLiquidations, useOrders, useQuotations, useRequests, useSales, useVendors
- Field tokens: assetId, code, date, department, item, quantity, received, requestId, source, status, unitCost, vendorId
- Selected record/form properties: none directly
- Data imports: @/components/data/DemoRegister, @/components/data/HrTools, @/components/data/OperationalDraft.module.css, @/components/data/StatusBadge, @/lib/demo/corporate, @/lib/demo/expenses, @/lib/demo/finance, @/lib/demo/hr, @/lib/demo/quotations, @/lib/demo/sourcing, @/lib/demo/workflows

## `src/app/(dashboard)/project-management/page.tsx`

- Hooks: useDepartments, useEmployees, useProjectWorkspace
- Field tokens: Completed, On-going, Overdue
- Selected record/form properties: assigneeId, blocker, category, departmentId, dependencies, end, id, milestone, notes, priority, progress, projectId, start, title, workflow
- Data imports: @/lib/demo/hr, @/lib/demo/master

## `src/app/(dashboard)/quotation-draft/page.tsx`

- Hooks: useAccounts, useBookingDocuments, useBookings, useCompanyProfile, useEstimates, useHq, useQuotations, useRates, useReferenceSources, useSales, useVendors
- Field tokens: type
- Selected record/form properties: id, links, quote, service, status, values
- Data imports: @/components/data/CompactNavigation, @/components/data/Toolbar, @/lib/demo/corporate, @/lib/demo/finance, @/lib/demo/quotations, @/lib/demo/sourcing, @/lib/demo/workflows

## `src/app/(dashboard)/services/brand/page.tsx`

- Hooks: none directly
- Field tokens: none directly
- Selected record/form properties: none directly
- Data imports: @/components/data/ColorSwatch, @/components/data/PendingAssetTile, @/components/data/Zoomable

## `src/app/(dashboard)/services/catalog/page.tsx`

- Hooks: useServiceCatalog
- Field tokens: category
- Selected record/form properties: none directly
- Data imports: @/components/data/CompactNavigation, @/components/data/DemoRegister, @/components/data/EditServiceDialog, @/components/data/OperationalDraft.module.css, @/components/data/ServiceCard, @/components/data/ServiceDetailDialog, @/components/data/ServicePage, @/components/data/Toolbar, @/components/data/Toolbar.module.css, @/lib/demo/master, @/lib/demo/service-actions, @/lib/fixtures/service-details, @/lib/fixtures/services

## `src/app/(dashboard)/settings/master-data/page.tsx`

- Hooks: useDepartments
- Field tokens: none directly
- Selected record/form properties: none directly
- Data imports: @/components/data/OperationalDraft.module.css, @/lib/demo/master

## `src/app/(dashboard)/settings/page.tsx`

- Hooks: none directly
- Field tokens: none directly
- Selected record/form properties: none directly
- Data imports: @/components/data/PresentationModules

## `src/app/(dashboard)/sourcing/cost-calculator/page.tsx`

- Hooks: useAccounts, useBookings, useDemoRecords, useEstimates, useField, useRates, useVendors
- Field tokens: none directly
- Selected record/form properties: currency, floor, fx, items, meta, parentId, pax, tax
- Data imports: @/components/data/CompactNavigation, @/components/data/OperationalDraft.module.css, @/components/data/Toolbar, @/lib/demo/corporate, @/lib/demo/records, @/lib/demo/sourcing, @/lib/demo/workflows

## `src/app/(dashboard)/sourcing/exhibitions/page.tsx`

- Hooks: useDemoExpenses, useExhibitions
- Field tokens: booth, budget, code, committed, end, lead, location, name, quarter, scope, source, start, status, team, venue, year
- Selected record/form properties: none directly
- Data imports: @/components/data/DemoRegister, @/components/data/StatusBadge, @/lib/demo/expenses, @/lib/demo/sourcing

## `src/app/(dashboard)/sourcing/procurement/page.tsx`

- Hooks: useBookings, useEstimates, useQuotations, useRates, useServiceCatalog, useVendors
- Field tokens: category, contact, cost, currency, date, dates, inclusions, pax, quantity, quotationId, rateId, reference, source, status, supplier, vendorId
- Selected record/form properties: none directly
- Data imports: @/components/data/DemoRegister, @/components/data/OperationalDraft.module.css, @/components/data/StatusBadge, @/lib/demo/master, @/lib/demo/quotations, @/lib/demo/sourcing, @/lib/demo/workflows

## `src/app/(dashboard)/sourcing/rates/page.tsx`

- Hooks: useRates, useVendors
- Field tokens: category, currency, destination, end, inclusions, net, package, partner, rateType, selling, source, sourceName, start, status, tier, unit, vendorId
- Selected record/form properties: none directly
- Data imports: @/components/data/DemoRegister, @/components/data/StatusBadge, @/lib/demo/sourcing

## `src/app/(dashboard)/sourcing/vendors/page.tsx`

- Hooks: useVendors
- Field tokens: code, commission, commissionType, contact, email, expiry, name, rating, source, status, supplierCategories, terms, territory
- Selected record/form properties: category, supplierCategories
- Data imports: @/components/data/DemoRegister, @/components/data/StatusBadge, @/lib/demo/sourcing, @/lib/fixtures/vendors
