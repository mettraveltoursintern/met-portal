// Synthetic PHP-only subledger. No journal posting, cash movement or payment initiation.
export type Row={id:string;[key:string]:string};
export type PR={id:string;type:string;status:string;amount:string};
export type Context={vendors:Row[];requests:PR[];bookings:Row[];today:string};
export const kinds=["invoice","prAllocation","settlement","settlementAllocation","statement","statementLine"] as const;
export type Kind=typeof kinds[number];
export const recorded=(r:Row)=>r.status==="Recorded (demo)";
export const live=(r:Row)=>r.status!=="Voided";
export const approved=(r:PR)=>r.type==="Purchase request"&&r.status==="Approved";
// Integer centavos; bounded to avoid unsafe integer addition even with large demo registers.
export function cents(s:string|undefined):number|null{
 if(!s||!/^\d{1,9}(\.\d{1,2})?$/.test(s))return null;
 const [w,f=""]=s.split(".");return Number(w)*100+Number(f.padEnd(2,"0"));
}
export function php(n:number){return "PHP "+(n/100).toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:2});}
export function validDate(s:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;}
const amount=(r:Row)=>cents(r.amount)||0;
const sum=(rs:Row[])=>rs.reduce((n,r)=>n+amount(r),0);
const find=(rs:Row[],id:string,kind:Kind)=>rs.find(r=>r.id===id&&r.kind===kind);
export const allocations=(rs:Row[],invoiceId:string)=>rs.filter(r=>r.kind==="prAllocation"&&r.invoiceId===invoiceId&&live(r));
export const allocated=(rs:Row[],invoiceId:string)=>sum(allocations(rs,invoiceId));
export const settlementAllocations=(rs:Row[],id:string)=>rs.filter(r=>r.kind==="settlementAllocation"&&r.settlementId===id&&live(r));
export function invoiceBalance(rs:Row[],invoice:Row,asOf="9999-12-31"){
 if(!recorded(invoice)||invoice.date>asOf)return 0;
 const paid=sum(rs.filter(r=>r.kind==="settlementAllocation"&&live(r)&&r.invoiceId===invoice.id&&rs.some(s=>s.kind==="settlement"&&s.id===r.settlementId&&recorded(s)&&s.date<=asOf)));
 return amount(invoice)-paid;
}
export function paymentState(rs:Row[],invoice:Row,today:string){
 if(!recorded(invoice))return invoice.status;
 const b=invoiceBalance(rs,invoice,today);
 if(b===0)return "Paid / settled";
 if(invoice.due<today)return "Overdue";
 if(invoice.due===today)return "Due today";
 return b<amount(invoice)?"Partially settled":"Outstanding";
}
export function prUsed(rs:Row[],id:string){return sum(rs.filter(r=>r.kind==="prAllocation"&&r.requestId===id&&live(r)&&rs.some(i=>i.kind==="invoice"&&i.id===r.invoiceId&&live(i))));}
export function procurementUsed(rs:Row[],id:string){return sum(rs.filter(r=>r.kind==="prAllocation"&&r.bookingId===id&&live(r)&&rs.some(i=>i.kind==="invoice"&&i.id===r.invoiceId&&live(i))));}
export function traceError(rs:Row[],invoice:Row,ctx:Context):string|undefined{
 for(const a of allocations(rs,invoice.id)){
  const p=ctx.requests.find(r=>r.id===a.requestId);
  if(!p||!approved(p)||cents(p.amount)===null||prUsed(rs,p.id)>cents(p.amount)!)return "Review approved PR linkage or amount";
  if(a.bookingId){const b=ctx.bookings.find(r=>r.id===a.bookingId);if(!b||b.vendorId!==invoice.vendorId||b.currency!=="PHP"||b.status==="Cancelled"||!(b.purchaseRequestIds||"").split(",").includes(a.requestId)||cents(b.cost)===null||procurementUsed(rs,b.id)>cents(b.cost)!)return "Review procurement linkage or amount";}
 }
 return undefined;
}
export function reconcile(rs:Row[],s:Row){
 const lines=rs.filter(r=>r.kind==="statementLine"&&r.statementId===s.id&&live(r));
 const invoiceSet=rs.filter(r=>r.kind==="invoice"&&recorded(r)&&r.vendorId===s.vendorId&&r.date<=s.date);
 const expected=invoiceSet.reduce((n,i)=>n+invoiceBalance(rs,i,s.date),0);
 const matched=new Set(lines.map(l=>l.invoiceId).filter(Boolean));
 const missing=invoiceSet.filter(i=>invoiceBalance(rs,i,s.date)>0&&!matched.has(i.id)).length;
 const differences=lines.filter(l=>{const i=invoiceSet.find(x=>x.id===l.invoiceId);return !i||invoiceBalance(rs,i,s.date)!==amount(l);}).length;
 const reported=amount(s),lineTotal=sum(lines);
 return {expected,reported,lineTotal,missing,differences,matched:reported===lineTotal&&reported===expected&&missing===0&&differences===0};
}
export function validatePayable(row:Row,all:Row[],ctx:Context):string|undefined{
 const others=all.filter(x=>x.id!==row.id),next=[...others,row],old=all.find(x=>x.id===row.id);
 if(!kinds.includes(row.kind as Kind))return "Unknown record type.";
 if(!["Draft","Recorded (demo)","Voided"].includes(row.status))return "Invalid sample status.";
 if(old&&old.kind!==row.kind)return "Record type cannot change.";
 if(old?.status==="Voided"&&row.status!=="Voided")return "Voided records cannot be reopened; enter a new sample record.";
 if(!row.reference)return "Enter a sample reference.";
 if(others.some(r=>r.kind===row.kind&&r.vendorId===row.vendorId&&r.reference.trim().toLowerCase()===row.reference.trim().toLowerCase()))return "Duplicate reference for this supplier and record type.";
 if(!ctx.vendors.some(v=>v.id===row.vendorId))return "Select an existing supplier.";
 const n=cents(row.amount);if(n===null||n<0||((row.kind!=="statement"&&row.kind!=="statementLine")&&n===0))return "Enter a valid PHP amount with at most two decimal places.";
 if(row.kind==="invoice"||row.kind==="settlement"||row.kind==="statement"){
  if(!validDate(row.date)||row.date>ctx.today)return "Enter a valid sample date no later than today.";
 }
 if(row.kind==="invoice"){
  if(!validDate(row.due)||row.due<row.date)return "Due date must be on or after invoice date.";
  const dependent=others.filter(r=>(r.kind==="settlementAllocation"||r.kind==="statementLine")&&r.invoiceId===row.id&&live(r));
  if(dependent.length&&old&&["vendorId","date","amount","status"].some(k=>old[k]!==row[k]))return "Resolve linked settlements or SOA lines before changing invoice amount, date, supplier or status.";
  if(allocations(next,row.id).some(a=>a.vendorId!==row.vendorId))return "Resolve existing PR allocations before changing supplier.";
  if(row.status==="Voided"&&allocations(next,row.id).length)return "Void PR allocations before voiding the invoice.";
  if(allocated(next,row.id)>n)return "Invoice amount cannot be below its PR allocations.";
  if(recorded(row)&&(allocated(next,row.id)!==n||traceError(next,row,ctx)))return "Allocate the full invoice to valid approved PRs before recording it.";
 }
 if(row.kind==="prAllocation"){
  const i=find(next,row.invoiceId,"invoice");
  if(!i||!live(i)||i.vendorId!==row.vendorId)return "Select a non-void invoice for the same supplier.";
  if(recorded(i)&&(!old||["invoiceId","requestId","bookingId","amount","status","vendorId"].some(k=>old[k]!==row[k])))return "Return the invoice to Draft before changing allocations.";
  if(old&&old.invoiceId!==row.invoiceId&&others.some(x=>x.id===old.invoiceId&&x.kind==="invoice"&&recorded(x)))return "Return the original invoice to Draft first.";
  if(live(row)){
   if(allocated(next,i.id)>amount(i))return "PR allocations exceed the invoice total.";
   const err=traceError(next,i,ctx);if(err)return err+".";
  }
 }
 if(row.kind==="settlement"){
  if(!["Payment","Credit note"].includes(row.settlementType))return "Choose payment or credit note.";
  const aa=settlementAllocations(next,row.id);
  if(aa.some(a=>a.vendorId!==row.vendorId))return "Resolve settlement allocations before changing supplier.";
  if(row.status==="Voided"&&aa.length)return "Void settlement allocations before voiding this record.";
  if(sum(aa)>n)return "Settlement amount cannot be below its allocations.";
  if(recorded(row)&&sum(aa)!==n)return "Allocate the full payment or credit note before recording it.";
  if(aa.some(a=>{const i=find(next,a.invoiceId,"invoice");return !i||!recorded(i)||i.date>row.date;}))return "Settlement cannot precede its allocated invoice date.";
 }
 if(row.kind==="settlementAllocation"){
  const i=find(next,row.invoiceId,"invoice"),s=find(next,row.settlementId,"settlement");
  if(!i||!recorded(i)||!s||!live(s)||i.vendorId!==row.vendorId||s.vendorId!==row.vendorId)return "Select a recorded invoice and settlement for this supplier.";
  if(recorded(s)&&(!old||["invoiceId","settlementId","amount","status","vendorId"].some(k=>old[k]!==row[k])))return "Return the payment or credit note to Draft before editing its allocations.";
  if(old&&old.settlementId!==row.settlementId&&others.some(x=>x.id===old.settlementId&&recorded(x)))return "Return the original settlement to Draft first.";
  if(s.date<i.date)return "Settlement date cannot precede the invoice date.";
  if(live(row)&&sum(settlementAllocations(next,s.id))>amount(s))return "Allocations exceed settlement amount.";
 }
 // Reserve live draft and recorded settlement allocations to avoid double allocation.
 if(row.kind==="settlement"||row.kind==="settlementAllocation"){
  for(const i of next.filter(r=>r.kind==="invoice"&&recorded(r))){
   const reserved=sum(next.filter(a=>a.kind==="settlementAllocation"&&a.invoiceId===i.id&&live(a)&&next.some(s=>s.kind==="settlement"&&s.id===a.settlementId&&live(s))));
   if(reserved>amount(i))return "Payments and credits would exceed an invoice balance.";
  }
 }
 if(row.kind==="statement"){
  const lines=others.filter(r=>r.kind==="statementLine"&&r.statementId===row.id&&live(r));
  if(lines.length&&old&&["vendorId","date"].some(k=>old[k]!==row[k]))return "Resolve statement lines before changing its date or supplier.";
  if(row.status==="Voided"&&lines.length)return "Void statement lines before voiding the SOA.";
 }
 if(row.kind==="statementLine"){
  const s=find(next,row.statementId,"statement"),i=find(next,row.invoiceId,"invoice");
  if(!s||!live(s)||s.vendorId!==row.vendorId)return "Select an SOA for this supplier.";
  if(live(row)&&row.invoiceId&&(!i||!recorded(i)||i.vendorId!==row.vendorId||i.date>s.date))return "Select an invoice recorded for the same supplier on or before the SOA date.";
  if(live(row)&&row.invoiceId&&others.some(l=>l.kind==="statementLine"&&live(l)&&l.statementId===s.id&&l.invoiceId===row.invoiceId))return "Invoice already appears in this SOA.";
 }
 return undefined;
}
