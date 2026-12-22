// Browser-local demonstration. No accreditation approval or procurement block is implied.
export type RecordRow={id:string;[key:string]:string};
export const accreditationStatuses=["Draft","For review","Recorded (demo)","Archived"];
export const renewalStatuses=["Not started","In progress","Submitted","Completed (demo)"];
export const ratingFields=["serviceScore","reliabilityScore","communicationScore","valueScore"] as const;
export function validDate(v:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const d=new Date(v+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v;}
export function manilaToday(){return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Manila",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}
function daysBetween(a:string,b:string){return (Date.parse(b+"T00:00:00Z")-Date.parse(a+"T00:00:00Z"))/86400000;}
export function expiryState(row:RecordRow,today:string):string{
 if(row.status==="Archived")return "Archived";
 if(!validDate(today)||!validDate(row.start)||!validDate(row.expiry)||row.expiry<row.start)return "Date pending";
 if(row.expiry<today)return "Expired";
 if(row.start>today)return "Pending date";
 const lead=Number(row.reminderDays);
 return daysBetween(today,row.expiry)<=(Number.isInteger(lead)&&lead>=0&&lead<=365&&row.reminderDays!==""?lead:30)?"Expiring soon":"Within validity";
}
export type Evidence={id:string;version:number;archived:boolean};
export function evidenceState(row:RecordRow,docs:Evidence[]):string{
 if(!row.documentId)return "Not linked";
 const d=docs.find(x=>x.id===row.documentId);
 if(!d||d.archived)return "Review evidence — missing or archived";
 if(String(d.version)!==row.documentVersion)return "Review evidence — version changed";
 return "Source linked";
}
export function accreditationError(row:RecordRow,all:RecordRow[],vendors:RecordRow[],docs:Evidence[]):string|undefined{
 if(!vendors.some(v=>v.id===row.vendorId))return "Select an existing supplier.";
 if(!row.reference||!row.title||!row.issuer)return "Enter the sample reference, accreditation type and issuer.";
 if(all.some(x=>x.id!==row.id&&x.vendorId===row.vendorId&&x.reference.toLowerCase()===row.reference.toLowerCase()))return "Accreditation reference already exists for this supplier.";
 if(!validDate(row.start)||!validDate(row.expiry)||row.expiry<row.start)return "Enter valid dates; expiry cannot precede the start.";
 const n=Number(row.reminderDays);if(!row.reminderDays||!Number.isInteger(n)||n<0||n>365)return "Enter whole reminder days from 0 to 365.";
 if(!accreditationStatuses.includes(row.status)||!renewalStatuses.includes(row.renewalStatus))return "Select valid record and renewal statuses.";
 if(row.previousId){const p=all.find(x=>x.id===row.previousId);if(!p||p.id===row.id||p.vendorId!==row.vendorId||p.title.toLowerCase()!==row.title.toLowerCase()||p.expiry>=row.expiry)return "Previous accreditation must belong to the same supplier and type and have an earlier expiry.";}
 if(all.some(x=>x.id!==row.id&&x.previousId===row.id&&(x.vendorId!==row.vendorId||x.title.toLowerCase()!==row.title.toLowerCase()||x.expiry<=row.expiry)))return "This change would invalidate a linked renewal. Resolve that link first.";
 if(row.status==="Recorded (demo)"&&evidenceState(row,docs)!=="Source linked")return "Link a current sample Company Documents reference before recording evidence, or keep as draft.";
 return undefined;
}
export function evaluationScore(row:RecordRow):number|null{
 const scores=ratingFields.map(k=>row[k]?.trim()?Number(row[k]):NaN);
 return scores.every(n=>Number.isInteger(n)&&n>=1&&n<=5)?scores.reduce((a,b)=>a+b,0)/scores.length:null;
}
export function ratingSummary(rows:RecordRow[],vendorId:string){const scores=rows.filter(r=>r.vendorId===vendorId&&r.status==="Completed").map(evaluationScore).filter((n):n is number=>n!==null);return {count:scores.length,average:scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:null};}
export function evaluationError(row:RecordRow,all:RecordRow[],vendors:RecordRow[],bookings:RecordRow[],today:string):string|undefined{
 if(!vendors.some(v=>v.id===row.vendorId))return "Select an existing supplier.";
 if(!row.reference||!validDate(row.date)||row.date>today)return "Enter a reference and valid evaluation date no later than today.";
 if(all.some(x=>x.id!==row.id&&x.vendorId===row.vendorId&&x.reference.toLowerCase()===row.reference.toLowerCase()))return "Evaluation reference already exists for this supplier.";
 if(row.bookingId&&!bookings.some(b=>b.id===row.bookingId&&b.vendorId===row.vendorId&&b.status==="Completed"))return "Select a completed procurement booking for this supplier, or clear the optional link.";
 if(!["Draft","Completed","Archived"].includes(row.status))return "Select a valid review status.";
 if(row.status==="Completed"&&(!row.reviewer||evaluationScore(row)===null))return "Complete the sample reviewer and all four scores (whole numbers 1–5).";
 if(ratingFields.some(k=>row[k]!==""&&row[k]!==undefined&&(!Number.isInteger(Number(row[k]))||Number(row[k])<1||Number(row[k])>5)))return "Scores must be whole numbers from 1 to 5.";
 return undefined;
}
