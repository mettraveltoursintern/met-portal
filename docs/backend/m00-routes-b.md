# M00 — Route inventory B

Baseline `ce28fd687b8c39da738eccf166e4b90d7086f280`. 14 of 41 dashboard page files inspected in this batch. Lexical candidates; imported panels, computed and nested fields need manual expansion. No fixture values included.

## `src/app/(dashboard)/hr/attendance/page.tsx`

- Hooks: useAttendance, useEmployees, useOvertime, useRequests
- Field tokens: date, department, employeeId, hours, in, notes, out, requestId, status
- Selected record/form properties: none directly
- Data imports: @/components/data/DemoRegister, @/components/data/HrTools, @/components/data/OperationalDraft.module.css, @/components/data/StatusBadge, @/lib/demo/hr

## `src/app/(dashboard)/hr/employees/page.tsx`

- Hooks: useCandidates, useDepartmentOptions, useEmployees, useJobs, useOpenings
- Field tokens: candidateId, code, department, email, employment, hire, name, phone, positions, status
- Selected record/form properties: none directly
- Data imports: @/components/data/DemoRegister, @/components/data/File201, @/components/data/HrTools, @/components/data/LeaveBalances, @/components/data/StatusBadge, @/lib/demo/hr

## `src/app/(dashboard)/hr/inventory/page.tsx`

- Hooks: useAssets, useDepartmentOptions, useEmployees, useOrders, useRequests
- Field tokens: category, code, department, employeeId, minStock, model, name, quantity, serial, source, value
- Selected record/form properties: none directly
- Data imports: @/components/data/DemoRegister, @/components/data/HrTools, @/components/data/OperationalDraft.module.css, @/components/data/StatusBadge, @/lib/demo/hr, @/lib/demo/workflows, @/lib/fixtures/inventory

## `src/app/(dashboard)/hr/job-descriptions/page.tsx`

- Hooks: none directly
- Field tokens: none directly
- Selected record/form properties: none directly
- Data imports: none directly

## `src/app/(dashboard)/hr/leave-petty-cash/page.tsx`

- Hooks: none directly
- Field tokens: none directly
- Selected record/form properties: none directly
- Data imports: @/components/data/HrTools, @/components/data/LeaveFocus

## `src/app/(dashboard)/hr/manpower/page.tsx`

- Hooks: none directly
- Field tokens: none directly
- Selected record/form properties: none directly
- Data imports: @/components/data/HrTools

## `src/app/(dashboard)/hr/performance/page.tsx`

- Hooks: none directly
- Field tokens: department, status
- Selected record/form properties: avgScore, count, department
- Data imports: @/components/data/DonutChart, @/components/data/StatusBadge, @/components/data/Toolbar, @/lib/demo/finance, @/lib/fixtures/performance

## `src/app/(dashboard)/hr/petty-cash/page.tsx`

- Hooks: useDemoRecords, useDepartments
- Field tokens: none directly
- Selected record/form properties: amount, date, department, description, kind, mode, payee, relatedId, requestId, source
- Data imports: @/components/data/CompactNavigation, @/components/data/DemoRegister, @/components/data/OperationalDraft.module.css, @/components/data/RecordTable, @/lib/demo/master, @/lib/demo/records

## `src/app/(dashboard)/hr/policies/page.tsx`

- Hooks: none directly
- Field tokens: category, policy, status
- Selected record/form properties: none directly
- Data imports: @/components/data/StatusBadge, @/components/data/Toolbar, @/lib/demo/finance, @/lib/fixtures/policies

## `src/app/(dashboard)/hr/recruitment/page.tsx`

- Hooks: none directly
- Field tokens: none directly
- Selected record/form properties: none directly
- Data imports: none directly

## `src/app/(dashboard)/hr/training/page.tsx`

- Hooks: useBatches, useCertificates, useEmployees, useEnrollments, usePrograms
- Field tokens: audience, batchId, cadence, capacity, category, code, completed, date, duration, employeeId, end, expires, format, issued, name, participant, programId, source, sourceName, start, status, title, trainer
- Selected record/form properties: none directly
- Data imports: @/components/data/DemoRegister, @/components/data/HrTools, @/components/data/StatusBadge, @/lib/demo/hr

## `src/app/(dashboard)/network/accounts/page.tsx`

- Hooks: useAccounts
- Field tokens: category, contact, description, email, industry, name, phone, relationship, source, status
- Selected record/form properties: none directly
- Data imports: @/components/data/AccountCard, @/components/data/DemoRegister, @/components/data/HrTools, @/components/data/StatusBadge, @/lib/demo/corporate

## `src/app/(dashboard)/network/contacts/page.tsx`

- Hooks: useHq
- Field tokens: address, emails, instagram, phones, photo, region, social, tiktok
- Selected record/form properties: address, emails, instagram, phones, photo, region, social, tiktok
- Data imports: @/components/data/DemoRegister, @/components/data/HrTools, @/components/data/OperationalDraft.module.css, @/components/data/ProfileEditor, @/lib/demo/corporate, @/lib/demo/records

## `src/app/(dashboard)/notifications/page.tsx`

- Hooks: useNotices
- Field tokens: type
- Selected record/form properties: none directly
- Data imports: @/components/data/CompactNavigation, @/components/data/OperationalDraft.module.css, @/components/data/Toolbar
