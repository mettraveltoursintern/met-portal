# M00 — Shared component and secondary store inventory

Pinned main `ce28fd687b8c39da738eccf166e4b90d7086f280`. 15 additional files read. Lexical candidates only: keys include registry references and event names; types excerpted; dynamic references need review. No record values.

## src/components/data/DocumentLibrary.tsx

- Key candidates: `met-demo-document-index-v1`
- Hooks: useDemoRecords, useDocuments
- Field tokens: module
```ts
type DocumentRecord={id:string;title:string;category:string;module:string;owner:string;url:string;preview?:string;version:number;updated:string;archived:boolean;previous:{url:string;version:number;updated:string}[]};
```

## src/components/data/FinancialPlanning.tsx

- Key candidates: none directly
- Hooks: useBudgets, useDemoExpenses, useDepartmentOptions, useForecasts, useProjects, useSales, useServiceCatalog
- Field tokens: amount, code, department, end, name, notes, owner, period, scope, service, source, start, status

## src/components/data/PresentationModules.tsx

- Key candidates: none directly
- Hooks: useAccounts, useBudgets, useDemoExpenses, useDepartments, useEmployees, useProjects, useSales, useServiceCatalog
- Field tokens: handler, period, project, service

## src/components/shell/ProfileMenu.tsx

- Key candidates: `met-demo-account-v1`, `met-demo-activity-log-v1`
- Hooks: useDemoRole, useDepartments, useDismissable, useExitAnimation, useHq
- Field tokens: reduceMotion
```ts
type Account = { name: string; email: string; department: string; reduceMotion: boolean; compactTables: boolean };
type Dialog = "profile" | "preferences" | "help" | "shortcuts" | "privacy";
```

## src/components/shell/useNotices.ts

- Key candidates: `met-demo-read-notifications-v1`
- Hooks: useAssets, useBookings, useNotices, useOrders, usePermits, useRates, useRequests, useVendors
- Field tokens: none directly
```ts
type Tone = "red" | "yellow" | "pink" | "teal";
export interface Notice { id: string; record: string; icon: LucideIcon; tone: Tone; title: string; text: string; when: string; date: string; days: number; href: string }
```

## src/components/shell/QuickSearch.tsx

- Key candidates: `met-demo-package-costings-v1`
- Hooks: useAccounts, useAssets, useAttendance, useBatches, useBookingDocuments, useBookings, useBudgets, useCandidates, useCashEntries, useCertificates, useCompanyProfile, useContacts, useDemoExpenses, useDemoRecords, useDemoRole, useDepartments, useDocuments, useEmployees, useEnrollments, useEstimates, useExhibitions, useForecasts, useHq, useIndex, useInterviews, useJobs, useLiquidations, useMrf, useOpenings, useOrders, useOvertime, usePermits, usePrograms, useProjects, useQuotations, useRates, useRequests, useSales, useServiceCatalog, useVendors
- Field tokens: notifications

## src/lib/portal-index.ts

- Key candidates: `met-demo-accounts-v1`, `met-demo-assets-v1`, `met-demo-attendance-v1`, `met-demo-booking-documents-v1-0`, `met-demo-booking-documents-v1-1`, `met-demo-booking-documents-v1-2`, `met-demo-budgets-v1`, `met-demo-candidates-v1`, `met-demo-certificates-v1`, `met-demo-company-profile-v1`, `met-demo-contacts-v1`, `met-demo-departments-v1`, `met-demo-document-index-v1`, `met-demo-employees-v1`, `met-demo-enrollments-v1`, `met-demo-exhibitions-v1`, `met-demo-expenses-v1`, `met-demo-financial-forecasts-v1`, `met-demo-financial-projects-v1`, `met-demo-hq-v1`, `met-demo-interviews-v1`, `met-demo-job-descriptions-v1`, `met-demo-job-openings-v1`, `met-demo-liquidations-v1`, `met-demo-manpower-v1`, `met-demo-overtime-v1`, `met-demo-package-costings-v1`, `met-demo-package-estimates-v1`, `met-demo-permits-v1`, `met-demo-petty-cash-v1`, `met-demo-purchase-orders-v1`, `met-demo-rates-v1`, `met-demo-requests-v1`, `met-demo-sales-v1`, `met-demo-service-catalog-v2`, `met-demo-supplier-bookings-v1`, `met-demo-training-batches-v1`, `met-demo-training-programs-v1`, `met-demo-vendors-v1`, `met-quotation-history-v1`
- Hooks: none directly
- Field tokens: none directly
```ts
export type ModuleSpec={label:string;path:string;title:string[];subtitle:string[];direct?:boolean;admin?:boolean};
export type DemoRole="employee"|"administrator";
export type SearchResult={key:string;label:string;detail:string;group:string;path:string;recordId?:string};
export type AuditAction="Viewed"|"Created"|"Updated"|"Deleted"|"Approved"|"Rejected"|"Returned"|"Status changed"|"Opened source"|"Print requested"|"Access denied"|"Demo role changed";
export type AuditChange={field:string;before?:string;after?:string};
export type AuditInput={action:AuditAction;module:string;recordId:string;changes?:AuditChange[]};
```

## src/lib/pricing/library.ts

- Key candidates: none directly
- Hooks: none directly
- Field tokens: none directly
```ts
export type SupplierRecord={id:string;[key:string]:string|undefined};
export type FieldKind="name"|"packageType"|"destination";
export type FieldPreset={id:string;kind:FieldKind;value:string};
export type PresetLine={category:CategoryId;description:string;details:string;unitBasis:string;vendorId:string;markup:string};
export type ItemPreset=PresetLine&{id:string;kind:"item"};
export type PackageTemplate={id:string;kind:"template";name:string;packageName:string;packageType:string;destination:string;currency:Currency;items:PresetLine[]};
export type LibraryEntry=FieldPreset|ItemPreset|PackageTemplate;
```

## src/lib/pricing/engine.ts

- Key candidates: none directly
- Hooks: none directly
- Field tokens: none directly
```ts
export type Currency="PHP"|"USD";
export type CategoryId="flights"|"accommodations"|"tours"|"transport"|"extras";
export type ClientSegment="fit"|"b2b"|"corporate"|"group";
export type Scenario="standard"|"peak"|"shoulder"|"low"|"rush"|"volumeTender";
export type LineItemInput={id:string;category:CategoryId;description:string;details?:string;qty:number|null;unitCost:number|null;markupPct:number;vendorId?:string;rateId?:string;bookingId?:string;sourceNote?:string};
export type QuoteInput={currency:Currency;pax:number;fxUsdPhp:number;taxServicePct:number;marginFloor:number;items:LineItemInput[]};
export type LineItemResult=LineItemInput&{totalCost:number;unitSellingPrice:number;totalSellingPrice:number;grossProfit:number};
export type Totals={totalCost:number;totalSelling:number;grossProfit:number;effectiveMarkup:number|null;grossMargin:number|null};
export type QuoteResult=ReturnType<typeof computeQuote>;
```

## src/app/(dashboard)/sourcing/cost-calculator/CostingLibrary.tsx

- Key candidates: none directly
- Hooks: none directly
- Field tokens: none directly

## src/app/(dashboard)/project-management/GanttWorkspace.tsx

- Key candidates: none directly
- Hooks: none directly
- Field tokens: none directly
```ts
type Props={tasks:Task[];all:Task[];projects:Project[];owner:(id:string)=>string;today:string;onEdit:(task:Task)=>void;onSchedule:(task:Task,dates:ScheduleDates)=>void;disabled:boolean};
```

## src/app/(dashboard)/quotation-draft/ServiceEditor.tsx

- Key candidates: none directly
- Hooks: none directly
- Field tokens: none directly

## src/app/(dashboard)/hr/employees/EmployeesPanel.tsx

- Key candidates: none directly
- Hooks: none directly
- Field tokens: none directly
```ts
type QuickFilter = "all" | EmployeeStatus;
type ViewMode = "table" | "tile";
```

## src/app/(dashboard)/hr/recruitment/RecruitmentPanel.tsx

- Key candidates: none directly
- Hooks: useCandidates, useDepartmentOptions, useEmployees, useInterviews, useJobs, useMrf, useOpenings
- Field tokens: applied, candidateId, code, date, deadline, department, description, employment, headcount, interviewer, jobId, mrfId, name, notes, openingId, posted, reason, setup, source, stage, status, target, time, title, urgency

## src/app/(dashboard)/hr/job-descriptions/JobDescriptionsPanel.tsx

- Key candidates: none directly
- Hooks: useDepartmentOptions, useJobs
- Field tokens: department, employment, qualifications, responsibilities, source, sourceName, status, summary, title, updated, version
