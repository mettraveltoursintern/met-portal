# M00 — Route inventory A

Baseline `ce28fd687b8c39da738eccf166e4b90d7086f280`. 14 of 41 dashboard page files inspected in this batch. This lexical scan lists direct hooks, field and property candidates and imported data modules, not validated DB fields. Imported panels, computed and nested fields require manual expansion. No fixture values included.

## `src/app/(dashboard)/administration/activity-logs/page.tsx`

- Hooks: useActivityLogs, useAuditFailure, useDemoRole
- Field tokens: none directly
- Selected record/form properties: none directly
- Data imports: @/components/data/OperationalDraft.module.css

## `src/app/(dashboard)/administration/knowledge-base/page.tsx`

- Hooks: useDemoRole, useKnowledge
- Field tokens: none directly
- Selected record/form properties: id
- Data imports: @/components/data/OperationalDraft.module.css

## `src/app/(dashboard)/booking-documents/page.tsx`

- Hooks: useBookingDocuments, useBookings, useQuotations
- Field tokens: amount, bookingId, client, confirmation, contact, date, dates, destination, details, pax, quotationId, reference, requirements, service, source, status, supplier, terms, visa
- Selected record/form properties: id
- Data imports: @/components/data/CompactNavigation, @/components/data/DemoRegister, @/components/data/OperationalDraft.module.css, @/components/data/StatusBadge, @/lib/demo/quotations, @/lib/demo/sourcing, @/lib/demo/workflows

## `src/app/(dashboard)/budgets/page.tsx`

- Hooks: useBudgets, useForecasts, useProjects
- Field tokens: none directly
- Selected record/form properties: none directly
- Data imports: @/components/data/FinancialPlanning, @/components/data/HrTools, @/components/data/PresentationModules, @/lib/demo/finance

## `src/app/(dashboard)/corporate/accreditations/page.tsx`

- Hooks: usePermits
- Field tokens: category, custodian, expiry, issued, issuer, notes, photo, reference, source, status, title
- Selected record/form properties: none directly
- Data imports: @/components/data/DemoRegister, @/components/data/HrTools, @/components/data/PermitCard, @/components/data/StatusBadge, @/lib/demo/corporate

## `src/app/(dashboard)/corporate/company-brand/page.tsx`

- Hooks: useCompanyProfile
- Field tokens: description, mission, name, promise, source, tagline, vision
- Selected record/form properties: mission, name, tagline, vision
- Data imports: @/components/data/DemoRegister, @/components/data/HrTools, @/components/data/OperationalDraft.module.css, @/components/data/ProfileEditor, @/lib/demo/corporate

## `src/app/(dashboard)/corporate/documents/page.tsx`

- Hooks: none directly
- Field tokens: none directly
- Selected record/form properties: none directly
- Data imports: @/components/data/DocumentLibrary, @/components/data/OperationalDraft.module.css

## `src/app/(dashboard)/corporate/org-chart/page.tsx`

- Hooks: none directly
- Field tokens: none directly
- Selected record/form properties: none directly
- Data imports: @/components/data/OperationalDraft.module.css, @/components/data/OrgChart, @/components/data/OrgChart.module.css

## `src/app/(dashboard)/financials/expenses/page.tsx`

- Hooks: useBudgets, useDemoExpenses, useDepartments, useExhibitions, useOrders, useProjects, useServiceCatalog
- Field tokens: category, project, year
- Selected record/form properties: amount, budgetId, category, date, department, description, exhibitionId, orderId, projectId, receipt, service, status
- Data imports: @/components/data/CompactNavigation, @/components/data/OperationalDraft.module.css, @/components/data/RecordTable, @/components/data/StatusBadge, @/components/data/Toolbar, @/lib/demo/expenses, @/lib/demo/finance, @/lib/demo/master, @/lib/demo/records, @/lib/demo/sourcing, @/lib/demo/workflows, @/lib/fixtures/expenses

## `src/app/(dashboard)/financials/payroll/page.tsx`

- Hooks: none directly
- Field tokens: none directly
- Selected record/form properties: none directly
- Data imports: @/components/data/PresentationModules

## `src/app/(dashboard)/financials/reports/page.tsx`

- Hooks: none directly
- Field tokens: none directly
- Selected record/form properties: none directly
- Data imports: @/components/data/PresentationModules

## `src/app/(dashboard)/financials/sales/page.tsx`

- Hooks: none directly
- Field tokens: none directly
- Selected record/form properties: none directly
- Data imports: @/components/data/PresentationModules

## `src/app/(dashboard)/forms/page.tsx`

- Hooks: useDepartments, useEmployees, useRequests
- Field tokens: type
- Selected record/form properties: amount, department, details, employeeId, end, filer, hours, item, leaveType, quantity, source, target, type, vendor
- Data imports: @/components/data/CompactNavigation, @/components/data/OperationalDraft.module.css, @/components/data/RecordTable, @/components/data/StatusBadge, @/components/data/Toolbar, @/lib/demo/hr, @/lib/demo/master, @/lib/demo/records

## `src/app/(dashboard)/home/page.tsx`

- Hooks: none directly
- Field tokens: none directly
- Selected record/form properties: none directly
- Data imports: @/lib/fixtures/company-brand
