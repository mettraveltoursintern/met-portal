// Fictional reviewed receipt evidence. Matching is not approval or posting.
export type Receipt={id:string;merchant:string;reference:string;date:string;currency:string;totalCents:number;fingerprint:string|null;confirmedAt:string;warnings:string[];entryId:string;prId:string;department:string;reviewer:string;note:string;matchedAt:string;status:"Matched"|"Voided";voidNote?:string};
export type Cash={id:string;date:string;department:string;payee:string;kind:string;cents:number;requestId:string;relatedId:string};
export type Liquidation={id:string;entryId:string;date:string;spent:number;returned:number;requestId:string};
export type Request={id:string;type:string;status:string;department:string;filer:string;amount:string;target:string;metadata?:Record<string,string>};
export type Extraction={documentType:string;schemaVersion:number;mode:string;confirmedValues:Record<string,string|null>;warnings:string[];confirmedAt:string;sourceFingerprint:string|null};
export type Draft=Pick<Receipt,"merchant"|"reference"|"date"|"currency"|"totalCents"|"fingerprint"|"confirmedAt"|"warnings">;
export function cents(s:string){if(!/^\d{1,9}(\.\d{1,2})?$/.test(s))return null;const [w,f=""]=s.split(".");return Number(w)*100+Number(f.padEnd(2,"0"));}
export function validDate(s:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;}
const norm=(s:string)=>s.normalize("NFKC").trim().toLowerCase().replace(/[\s\p{P}]+/gu,"");
export function fromConfirmed(c:Extraction):{draft?:Draft;error?:string}{
 if(c.documentType!=="receipt"||c.mode!=="synthetic_demo"||c.schemaVersion!==1)return {error:"Confirm a synthetic receipt in the shared scanner."};
 const v=c.confirmedValues,n=cents(v.total||"");
 if(!v.merchant?.trim()||!validDate(v.transactionDate||"")||v.currency!=="PHP"||n===null||n<=0)return {error:"Matching requires a reviewed merchant, ISO date, PHP currency and positive total. Correct the receipt in the scanner; no currency conversion is assumed."};
 return {draft:{merchant:v.merchant.trim(),reference:v.reference?.trim()||"",date:v.transactionDate!,currency:"PHP",totalCents:n,fingerprint:c.sourceFingerprint,confirmedAt:c.confirmedAt,warnings:c.warnings}};
}
export const active=(r:Receipt)=>r.status==="Matched";
export const matchedTotal=(rs:Receipt[],entryId:string)=>rs.filter(r=>active(r)&&r.entryId===entryId).reduce((n,r)=>n+r.totalCents,0);
export const returnedTotal=(cash:Cash[],id:string)=>cash.filter(x=>x.kind==="Returned cash"&&x.relatedId===id).reduce((n,x)=>n+x.cents,0);
export function capacity(c:Cash,cash:Cash[],liqs:Liquidation[]){const l=liqs.find(x=>x.entryId===c.id);return l?l.spent:c.cents-returnedTotal(cash,c.id);}
export function duplicates(d:Draft,rs:Receipt[]){
 const live=rs.filter(active);const exact=live.filter(r=>!!d.fingerprint&&r.fingerprint===d.fingerprint);
 const ref=live.filter(r=>!!norm(d.reference)&&norm(d.reference)===norm(r.reference)&&norm(d.merchant)===norm(r.merchant));
 const similar=live.filter(r=>norm(d.merchant)===norm(r.merchant)&&r.date===d.date&&r.currency===d.currency&&r.totalCents===d.totalCents&&!exact.includes(r)&&!ref.includes(r));
 return {exact,ref,similar};
}
export function advanceCandidates(d:Draft,department:string,cash:Cash[],liqs:Liquidation[],rs:Receipt[],requests:Request[]){
 if(!department)return [];
 return cash.filter(c=>c.kind==="Disbursement"&&c.department===department).map(c=>{
  const l=liqs.find(x=>x.entryId===c.id),remaining=capacity(c,cash,liqs)-matchedTotal(rs,c.id);
  const eligible=d.date>=c.date&&(!l||d.date<=l.date)&&remaining>=d.totalCents;
  const linked=requests.find(r=>r.id===c.requestId);
  return {entry:c,liquidation:l,remaining,eligible,exact:remaining===d.totalCents,person:linked?.filer||c.payee,reason:d.date<c.date?"Receipt precedes advance":l&&d.date>l.date?"Receipt follows liquidation":remaining<d.totalCents?"Insufficient unmatched spend":remaining===d.totalCents?"Exact remaining amount":"Partial amount fits"};
 }).sort((a,b)=>Number(b.eligible)-Number(a.eligible)||Number(b.exact)-Number(a.exact)||b.entry.date.localeCompare(a.entry.date));
}
export function prCandidates(d:Draft,department:string,requests:Request[],rs:Receipt[]){
 return requests.filter(r=>r.type==="Purchase request"&&r.status==="Approved"&&r.department===department).map(r=>{
  const remaining=(cents(r.amount)??0)-rs.filter(x=>active(x)&&x.prId===r.id).reduce((n,x)=>n+x.totalCents,0);
  const merchant=!!r.metadata?.vendor&&norm(r.metadata.vendor)===norm(d.merchant);
  return {request:r,remaining,eligible:remaining>=d.totalCents,merchant,exact:remaining===d.totalCents};
 }).sort((a,b)=>Number(b.eligible)-Number(a.eligible)||Number(b.merchant)-Number(a.merchant)||Number(b.exact)-Number(a.exact));
}
export function matchError(r:Receipt,cash:Cash[],liqs:Liquidation[],requests:Request[],rs:Receipt[],today:string){
 if(r.status!=="Matched"||!r.reviewer.trim()||!r.note.trim())return "Enter fictional reviewer and match rationale.";
 if(!r.merchant.trim()||r.currency!=="PHP"||!validDate(r.date)||r.date>today||!Number.isSafeInteger(r.totalCents)||r.totalCents<=0)return "Invalid reviewed receipt date, currency or amount.";
 const dup=duplicates(r,rs);if(dup.exact.length||dup.ref.length)return "Duplicate source or supplier receipt reference. Resolve the existing record before matching.";
 const c=advanceCandidates(r,r.department,cash,liqs,rs,requests).find(x=>x.entry.id===r.entryId);
 if(!c?.eligible)return "Select an eligible disbursement in the same department with sufficient unmatched spend and valid dates.";
 if(r.prId&&!prCandidates(r,r.department,requests,rs).some(x=>x.request.id===r.prId&&x.eligible))return "Select an approved same-department PR with enough unmatched receipt amount, or clear the PR.";
 return undefined;
}
export function liquidationEvidenceError(rs:Receipt[],entryId:string,spent:number,date:string,ack:boolean){
 const linked=rs.filter(r=>active(r)&&r.entryId===entryId),total=matchedTotal(rs,entryId);
 if(linked.some(r=>r.date>date))return "Liquidation date cannot precede a matched receipt.";
 if(total>spent)return "Matched receipts exceed documented spend. Resolve the evidence first.";
 if(linked.length&&total<spent&&!ack)return "Acknowledge the amount not supported by matched receipts before recording.";
 return undefined;
}
export function voidError(r:Receipt,liqs:Liquidation[],note:string){if(!active(r)||!note.trim())return "Enter a reason for voiding the match.";if(liqs.some(l=>l.entryId===r.entryId))return "A settled liquidation's receipt evidence is locked; correction policy is pending.";return undefined;}
