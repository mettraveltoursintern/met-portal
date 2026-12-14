# M00 — Source inventory: shared models and stores

Pinned main: `ce28fd687b8c39da738eccf166e4b90d7086f280`. Direct source reads of 15 files. Lexical inventory; declarations are source excerpts, not an exhaustive physical column dictionary. Dynamic suffixes and nested structures require expansion before their migration. No fixture record values exported.

## src/lib/demo/corporate.ts

Candidate key literals: `met-demo-company-profile-v1`, `met-demo-hq-v1`, `met-demo-permits-v1`, `met-demo-accounts-v1`, `met-demo-contacts-v1`, `met-demo-service-commitments-v1`

```ts
export const useCompanyProfile=()=>useDemoRecords("met-demo-company-profile-v1",profileSeed);
export const useHq=()=>useDemoRecords("met-demo-hq-v1",hqSeed);
export const usePermits=()=>useDemoRecords("met-demo-permits-v1",permits);
export const useAccounts=()=>useDemoRecords("met-demo-accounts-v1",accountSeed);
export const useContacts=()=>useDemoRecords("met-demo-contacts-v1",contactSeed);
export const useCommitments=()=>useDemoRecords("met-demo-service-commitments-v1",empty);
```

## src/lib/demo/expenses.ts

Candidate key literals: `met-demo-expenses-v1`

```ts
export type DemoExpense=ExpenseRecord&{service?:string;receipt?:string;projectId?:string;budgetId?:string;exhibitionId?:string;liquidationId?:string;requestId?:string;orderId?:string};
export function useDemoExpenses(){return useDemoRecords<DemoExpense>("met-demo-expenses-v1",seed);}
```

## src/lib/demo/finance.ts

Candidate key literals: `met-demo-sales-v1`, `met-demo-budgets-v1`, `met-demo-financial-projects-v1`, `met-demo-financial-forecasts-v1`

```ts
export type Sale={id:string;date:string;client:string;service:string;handler:string;amount:number;cost?:number;proof?:string;projectId?:string;accountId?:string;quotationId?:string;bookingId?:string;employeeId?:string;status:"Quoted"|"Confirmed"|"Collected"};
export type Budget={id:string;period:string;department:string;purpose:string;allocated:number;used:number;usageMode?:"manual"|"linked";category?:string;source?:string;status:"Draft"|"For review"|"Approved"};
export const useSales=()=>useDemoRecords("met-demo-sales-v1",salesSeed);
export const useBudgets=()=>useDemoRecords("met-demo-budgets-v1",budgetSeed);
export const useProjects=()=>useDemoRecords("met-demo-financial-projects-v1",empty);
export const useForecasts=()=>useDemoRecords("met-demo-financial-forecasts-v1",empty);
```

## src/lib/demo/hr.ts

Candidate key literals: `met-demo-job-descriptions-v1`, `met-demo-employees-v1`, `met-demo-manpower-v1`, `met-demo-job-openings-v1`, `met-demo-candidates-v1`, `met-demo-interviews-v1`, `met-demo-training-programs-v1`, `met-demo-enrollments-v1`, `met-demo-certificates-v1`, `met-demo-training-batches-v1`, `met-demo-assets-v1`, `met-demo-attendance-v1`, `met-demo-overtime-v1`, `met-demo-requests-v1`

```ts
export const useJobs=()=>useDemoRecords("met-demo-job-descriptions-v1",jobSeed);
export const useEmployees=()=>useDemoRecords("met-demo-employees-v1",employeeSeed);
export const useMrf=()=>useDemoRecords("met-demo-manpower-v1",empty);
export const useOpenings=()=>useDemoRecords("met-demo-job-openings-v1",openingSeed);
export const useCandidates=()=>useDemoRecords("met-demo-candidates-v1",candidateSeed);
export const useInterviews=()=>useDemoRecords("met-demo-interviews-v1",interviewSeed);
export const usePrograms=()=>useDemoRecords("met-demo-training-programs-v1",programSeed);
export const useEnrollments=()=>useDemoRecords("met-demo-enrollments-v1",enrollmentSeed);
export const useCertificates=()=>useDemoRecords("met-demo-certificates-v1",certSeed);
export const useBatches=()=>useDemoRecords("met-demo-training-batches-v1",empty);
export const useAssets=()=>useDemoRecords("met-demo-assets-v1",assetSeed);
export const useAttendance=()=>useDemoRecords("met-demo-attendance-v1",attendanceSeed);
export const useOvertime=()=>useDemoRecords("met-demo-overtime-v1",empty);
export type RequestStatus="Pending"|"Approved"|"Returned"|"Rejected";
export type InternalRequest={id:string;type:string;filer:string;department:string;target:string;amount:string;details:string;source:string;status:RequestStatus;events:{status:RequestStatus;at:string;note:string}[];employeeId?:string;metadata?:Record<string,string>};
export const useRequests=()=>useDemoRecords("met-demo-requests-v1",requestSeed);
```

## src/lib/demo/master.ts

Candidate key literals: `met-demo-service-catalog-v2`, `met-demo-departments-v1`

```ts
export type Department={id:string;name:string;description:string;active:boolean};
export function useServiceCatalog(){return useDemoRecords<Service>("met-demo-service-catalog-v2",services);}
export function useDepartments(){return useDemoRecords<Department>("met-demo-departments-v1",departments);}
```

## src/lib/demo/quotations.ts

Candidate key literals: `met-demo-quotation-history-v1`

```ts
export type Day = { route: string; activities: string; date?:string };
export type Flight = { route: string; time: string; date?:string; origin?:string; destination?:string; etd?:string; eta?:string };
export type Service = "tour" | "education" | "transport" | "accommodation" | "ticketing" | "insurance" | "immigration" | "voucher";
export type Quote = {
export type QuoteStatus = "Draft" | "Sent (demo)" | "Accepted (demo)" | "Declined (demo)";
export type SavedQuote={id:string;service:Service;quote:Quote;status:QuoteStatus;updated:string;links?:QuoteLinks};
export type QuoteLinks={accountId:string;vendorId:string;rateId:string;estimateId:string;total:string;directCost:string;basis:string};
export const useQuotations=()=>useDemoRecords("met-demo-quotation-history-v1",seed);
```

## src/lib/demo/sourcing.ts

Candidate key literals: `met-demo-vendors-v1`, `met-demo-rates-v1`, `met-demo-supplier-bookings-v1`, `met-demo-exhibitions-v1`

```ts
export const useVendors=()=>useDemoRecords("met-demo-vendors-v1",vendorSeed);
export const useRates=()=>useDemoRecords("met-demo-rates-v1",rateSeed);
export const useBookings=()=>useDemoRecords("met-demo-supplier-bookings-v1",bookingSeed);
export const useExhibitions=()=>useDemoRecords("met-demo-exhibitions-v1",exhibitionSeed);
```

## src/lib/demo/workflows.ts

Candidate key literals: `met-demo-package-estimates-v1`, `met-demo-purchase-orders-v1`, `met-demo-petty-cash-v1`, `met-demo-liquidations-v1`, `met-demo-booking-documents-v1-`

```ts
export type CashEntry={id:string;date:string;department:string;description:string;payee:string;mode:string;kind:string;cents:number;requestId:string;relatedId:string;source:string};
export type Liquidation={id:string;entryId:string;date:string;spent:number;returned:number;notes:string;source:string;requestId:string};
export const useEstimates=()=>useDemoRecords("met-demo-package-estimates-v1",empty);
export const useOrders=()=>useDemoRecords("met-demo-purchase-orders-v1",empty);
export const useCashEntries=()=>useDemoRecords("met-demo-petty-cash-v1",cash);
export const useLiquidations=()=>useDemoRecords("met-demo-liquidations-v1",liquid);
export const useBookingDocuments=(kind:number)=>useDemoRecords("met-demo-booking-documents-v1-"+kind,empty);
```

## src/lib/project-management/model.ts

Candidate key literals: none

```ts
export type Workflow = "active" | "on_hold" | "closed" | "cancelled";
export type Task = {
export type Project = { id: string; name: string; description: string; revision: number };
export type Workspace = { version: 1; revision: number; projects: Project[]; tasks: Task[] };
export type Status = "Completed" | "On-going" | "Pending" | "Blocked" | "On hold" | "Closed" | "Cancelled";
export type ScheduleMode="move"|"start"|"end";
export type ScheduleDates={start:string;end:string};
```

## src/lib/project-management/storage.ts

Candidate key literals: `met-demo-project-workspace-v1`, `met-demo-project-workspace`

```ts
export function useProjectWorkspace(){
```

## src/lib/assistant/storage.ts

Candidate key literals: `met-assistant-knowledge-demo-v1`, `met-assistant-support-demo-v1`

```ts
export type DemoTicket={id:string;category:string;department:string;page:string;summary:string;attempted:number;flow?:FlowId;created:string;status:"Demo open"};
export function useKnowledge(){return useDemoRecords<Entry>(KNOWLEDGE_KEY,seedEntries);}
export function useDemoTickets(){return useDemoRecords<DemoTicket>(SUPPORT_KEY,empty);}
export type SupportCategory=keyof typeof supportRoutes;
```

## src/lib/assistant/engine.ts

Candidate key literals: none

```ts
export type Category="Services"|"Navigation"|"Forms"|"Troubleshooting"|"Company"|"Policies";
export type Entry={id:string;title:string;category:Category;keywords:string;answer:string;source:string;sourceStatus:"Reference"|"Prototype"|"Synthetic";role:DemoRole|"all";status:"Published"|"Draft"|"Archived";path?:string};
export type Action={label:string;path:string};
export type Reply={text:string;source?:string;actions?:Action[];flow?:FlowId;escalate?:boolean;options?:string[]};
export type FlowId=keyof typeof flows;
```

## src/lib/activity-log.ts

Candidate key literals: `met-demo-audit-role-v1`, `met-demo-activity-log-v1`, `met-demo-audit-change`

```ts
export type AuditEvent=AuditInput&{id:string;at:string;actor:string;role:DemoRole;outcome:"Demo event"};
export function useDemoRole(){return useSyncExternalStore(subscribe,currentRole,()=>"employee" as DemoRole);}
export function useAuditFailure(){return useSyncExternalStore(subscribe,()=>storageFailed,()=>false);}
export function useActivityLogs():AuditEvent[]{
```

## src/lib/quotation-images.ts

Candidate key literals: `met-quotation-reference-images-v1`

```ts
export type ReferenceImage={id:string;title:string;caption:string;included:boolean;name:string;bytes:number;width:number;height:number};
export type ReferenceGallery={included:boolean;layout:"full"|"two";images:ReferenceImage[]};
```

## src/lib/quotation-schema.ts

Candidate key literals: none

```ts
export type FieldType="text"|"textarea"|"number"|"date"|"time"|"select"|"photo";
export type FieldSpec={key:string;label:string;type?:FieldType;placeholder?:string;options?:string[];reuse?:boolean;required?:boolean};
export type GroupSpec={key:string;label:string;singular:string;fields:FieldSpec[];children?:GroupSpec[];reuse?:boolean};
export type ServiceData={values:Record<string,string>;groups:Record<string,ServiceRow[]>};
export type ServiceRow={id:string;values:Record<string,string>;groups:Record<string,ServiceRow[]>};
export type Schema={fields:FieldSpec[];groups:GroupSpec[]};
```

Read each source again before implementing its domain. `met-demo-quotation-history-v1` is the observed producer; `met-quotation-history-v1` in portal-index is incorrect. Booking document key prefix is suffixed by kind 0/1/2. IndexedDB files and workspace envelopes need separate adapters. Do not migrate demo records.
