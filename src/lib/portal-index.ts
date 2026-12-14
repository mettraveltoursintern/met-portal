// Shared allowlist: only business records are indexed/audited, never arbitrary browser keys.
export type ModuleSpec={label:string;path:string;title:string[];subtitle:string[];direct?:boolean;admin?:boolean};
export const modules:Record<string,ModuleSpec>={
 "met-quotation-history-v1":{label:"Quotations",path:"/quotation-draft",title:["quote.title"],subtitle:["quote.reference","quote.client","status"],direct:true},
 "met-demo-package-costings-v1":{label:"Costing sheets",path:"/sourcing/cost-calculator",title:["meta.name"],subtitle:["meta.reference","meta.destination","meta.client"],direct:true},
 "met-demo-vendors-v1":{label:"Suppliers",path:"/sourcing/vendors",title:["name"],subtitle:["code","category"],direct:true},
 "met-demo-vendor-accreditations-v1":{label:"Vendor accreditations",path:"/sourcing/vendors",title:["reference"],subtitle:["title","vendorName","status"],direct:true},
 "met-demo-supplier-payables-v1":{label:"Supplier payables",path:"/sourcing/vendors",title:["reference"],subtitle:["kind","vendorName","status"],direct:true},
 "met-demo-vendor-evaluations-v1":{label:"Vendor evaluations",path:"/sourcing/vendors",title:["reference"],subtitle:["vendorName","status"],direct:true},
 "met-demo-rates-v1":{label:"Contracted rates",path:"/sourcing/rates",title:["partner","package"],subtitle:["destination","category","currency"],direct:true},
 "met-demo-supplier-bookings-v1":{label:"Procurement",path:"/sourcing/procurement",title:["reference"],subtitle:["supplier","category"],direct:true},
 "met-demo-exhibitions-v1":{label:"Exhibitions",path:"/sourcing/exhibitions",title:["name"],subtitle:["code","venue","location"],direct:true},
 "met-demo-document-index-v1":{label:"Documents",path:"/corporate/documents",title:["title"],subtitle:["module","category"],direct:true},
 "met-demo-permits-v1":{label:"Accreditations",path:"/corporate/accreditations",title:["title"],subtitle:["issuer","category","reference"],direct:true},
 "met-demo-accounts-v1":{label:"Accounts",path:"/network/accounts",title:["name"],subtitle:["category","industry"],direct:true},
 "met-demo-contacts-v1":{label:"Contacts",path:"/network/contacts",title:["name"],subtitle:["position","department"]},
 "met-demo-sales-v1":{label:"Sales",path:"/financials/sales",title:["id"],subtitle:["client","service","status"]},
 "met-demo-expenses-v1":{label:"Expenses",path:"/financials/expenses",title:["id"],subtitle:["category","status"]},
 "met-demo-budgets-v1":{label:"Budgets",path:"/budgets",title:["purpose"],subtitle:["department","period","status"]},
 "met-demo-pr-routing-rules-v1":{label:"PR routing rules",path:"/forms",title:["name"],subtitle:["department","status"],direct:true},
 "met-demo-requests-v1":{label:"Requests",path:"/forms",title:["type"],subtitle:["id","department","status"],direct:true},
 "met-demo-booking-documents-v1-0":{label:"Partner booking forms",path:"/booking-documents",title:["reference"],subtitle:["client","service"],direct:true},
 "met-demo-booking-documents-v1-1":{label:"Visa proposals",path:"/booking-documents",title:["reference"],subtitle:["client","service"],direct:true},
 "met-demo-booking-documents-v1-2":{label:"Confirmation vouchers",path:"/booking-documents",title:["reference"],subtitle:["client","service"],direct:true},
 "met-demo-employees-v1":{label:"Employees",path:"/hr/manpower",title:["name"],subtitle:["code","department"]},
 "met-demo-job-descriptions-v1":{label:"Job descriptions",path:"/hr/manpower",title:["title"],subtitle:["department"]},
 "met-demo-assets-v1":{label:"Inventory",path:"/hr/inventory",title:["name"],subtitle:["code","category"],direct:true},
 "met-demo-training-programs-v1":{label:"Training",path:"/hr/training",title:["name","title"],subtitle:["category"]},
 "met-demo-service-catalog-v2":{label:"Services",path:"/services/catalog",title:["title"],subtitle:["category"]},
 "met-demo-departments-v1":{label:"Departments",path:"/settings/master-data",title:["name"],subtitle:[]},
 "met-demo-purchase-orders-v1":{label:"Purchase orders",path:"/hr/inventory",title:["reference","id"],subtitle:["status"]},
 "met-demo-petty-cash-v1":{label:"Petty cash",path:"/hr/leave-petty-cash",title:["id"],subtitle:["department","kind"]},
 "met-demo-receipt-matches-v1":{label:"Receipt matching",path:"/hr/petty-cash",title:["id"],subtitle:["status"]},
 "met-demo-liquidations-v1":{label:"Liquidations",path:"/hr/leave-petty-cash",title:["id"],subtitle:[]},
 "met-demo-package-estimates-v1":{label:"Package estimates",path:"/sourcing/procurement",title:["name"],subtitle:["currency"]},
 "met-demo-manpower-v1":{label:"Manpower requests",path:"/hr/manpower",title:["id"],subtitle:["department","status"]},
 "met-demo-job-openings-v1":{label:"Job openings",path:"/hr/manpower",title:["title","id"],subtitle:["department","status"]},
 "met-demo-candidates-v1":{label:"Candidates",path:"/hr/manpower",title:["id"],subtitle:["status"]},
 "met-demo-interviews-v1":{label:"Interviews",path:"/hr/manpower",title:["id"],subtitle:["status"]},
 "met-demo-enrollments-v1":{label:"Training enrollments",path:"/hr/training",title:["id"],subtitle:["status"]},
 "met-demo-certificates-v1":{label:"Training certificates",path:"/hr/training",title:["title","id"],subtitle:["status"]},
 "met-demo-training-batches-v1":{label:"Training batches",path:"/hr/training",title:["name","id"],subtitle:["status"]},
 "met-demo-attendance-v1":{label:"Attendance",path:"/hr/leave-petty-cash",title:["id"],subtitle:["date","status"]},
 "met-demo-overtime-v1":{label:"Overtime",path:"/hr/leave-petty-cash",title:["id"],subtitle:["date","status"]},
 "met-demo-company-profile-v1":{label:"Company information",path:"/corporate/company-brand",title:["name"],subtitle:[]},
 "met-demo-hq-v1":{label:"HQ information",path:"/network/contacts",title:["id"],subtitle:[]},
 "met-demo-financial-projects-v1":{label:"Financial projects",path:"/financials/reports",title:["name","id"],subtitle:[]},
 "met-demo-financial-forecasts-v1":{label:"Forecasts",path:"/financials/reports",title:["name","id"],subtitle:[]},
};
export const adminPath="/administration/activity-logs";
export type DemoRole="employee"|"administrator";
export type SearchResult={key:string;label:string;detail:string;group:string;path:string;recordId?:string};
export function stringAt(value:unknown,path:string):string{
 let v:unknown=value;for(const k of path.split(".")){if(!v||typeof v!=="object")return "";v=(v as Record<string,unknown>)[k];}
 return typeof v==="string"&&!v.startsWith("data:")?v.slice(0,180):typeof v==="number"&&Number.isFinite(v)?String(v):"";
}
export function indexRecords(key:string,rows:readonly unknown[]):SearchResult[]{
 const spec=modules[key];if(!spec)return [];
 return rows.flatMap(row=>{const id=stringAt(row,"id");if(!id)return [];const label=spec.title.map(k=>stringAt(row,k)).filter(Boolean).join(" · ")||id;
 return [{key:key+":"+id,label,detail:spec.subtitle.map(k=>stringAt(row,k)).filter(Boolean).join(" · "),group:spec.label,path:spec.path,...(spec.direct?{recordId:id}:{})}];});
}
export function searchResults(rows:SearchResult[],query:string,role:DemoRole):SearchResult[]{
 const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const visible=rows.filter(x=>role==="administrator"||!x.path.startsWith("/administration/"));
 if(!terms.length)return visible.filter(x=>x.group==="Pages").slice(0,12);
 return visible.map(x=>({x,score:terms.every(t=>(x.label+" "+x.detail+" "+x.group+" "+(x.recordId||"")).toLowerCase().includes(t))?((x.label.toLowerCase().startsWith(terms.join(" "))?6:0)+(x.label.toLowerCase().includes(terms.join(" "))?3:0)): -1})).filter(x=>x.score>=0).sort((a,b)=>b.score-a.score).slice(0,50).map(x=>x.x);
}
export type AuditAction="Viewed"|"Created"|"Updated"|"Deleted"|"Approved"|"Rejected"|"Returned"|"Status changed"|"Opened source"|"Print requested"|"Access denied"|"Demo role changed";
export type AuditChange={field:string;before?:string;after?:string};
export type AuditInput={action:AuditAction;module:string;recordId:string;changes?:AuditChange[]};
const safeStates=new Set(["Draft","For review","Approved","Rejected","Returned","Pending","Active","Inactive","Confirmed","Cancelled","Completed","Requested","Archived","Sent (demo)","Accepted (demo)","Declined (demo)","Quoted","Collected","active","inactive","posted","draft","void"]);
function safeValue(field:string,v:unknown,key:string):string|undefined{
 if(field==="status"&&typeof v==="string"&&safeStates.has(v))return v;
 if(field==="archived"&&typeof v==="boolean")return String(v);
 if(key==="met-demo-rates-v1"&&["net","selling"].includes(field)&&typeof v!=="object"&&v!==""&&Number.isFinite(Number(v)))return String(Number(v));
 if(key==="met-demo-rates-v1"&&field==="currency"&&typeof v==="string"&&/^[A-Z]{3}$/.test(v))return v;
 return undefined;
}
function obj(v:unknown):Record<string,unknown>{return v&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:{};}
export function diffRecords(key:string,before:readonly unknown[],after:readonly unknown[]):AuditInput[]{
 const spec=modules[key];if(!spec)return [];
 const old=new Map(before.map(x=>[stringAt(x,"id"),obj(x)])),next=new Map(after.map(x=>[stringAt(x,"id"),obj(x)]));const out:AuditInput[]=[];
 for(const [id,r] of next){if(!id)continue;const prior=old.get(id);if(!prior){out.push({action:"Created",module:spec.label,recordId:id});continue;}
 const changes=Array.from(new Set([...Object.keys(prior),...Object.keys(r)])).filter(k=>!["updated","savedAt"].includes(k)&&JSON.stringify(prior[k])!==JSON.stringify(r[k])).map(k=>({field:k,before:safeValue(k,prior[k],key),after:safeValue(k,r[k],key)}));
 if(!changes.length)continue;
 const status=changes.find(x=>x.field==="status");
 const action:AuditAction=status?.after==="Approved"?"Approved":status?.after==="Rejected"?"Rejected":status?.after==="Returned"?"Returned":status?"Status changed":"Updated";
 out.push({action,module:spec.label,recordId:id,changes});
 }
 for(const [id] of old)if(id&&!next.has(id))out.push({action:"Deleted",module:spec.label,recordId:id});
 return out;
}
