// Synthetic PHP approval/budget simulation. Not an authorization system.
export type Rule={id:string;[key:string]:string};
export type Route={ruleId:string;ruleName:string;revision:string;budgetId:string;department:string;period:string;amountCents:number;steps:string[];completed:number;submittedAt:string};
export type RequestLike={id:string;type:string;department:string;target:string;amount:string;status:string;route?:Route};
export type BudgetLike={id:string;department:string;period:string;allocated:number;used:number;usageMode?:string;status:string};
export type ExpenseLike={id:string;department:string;date:string;amount:number;status:string;budgetId?:string;requestId?:string};
export const prType="Purchase request";
export function cents(value:string){if(!/^\d{1,9}(\.\d{1,2})?$/.test(value))return null;const [w,f=""]=value.split(".");return Number(w)*100+Number(f.padEnd(2,"0"));}
const nc=(n:number)=>Number.isFinite(n)?Math.round(n*100):0;
export function php(n:number){return "PHP "+(n/100).toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:2});}
export function validDate(s:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;}
export const roles=(value:string)=>value.split("\n").map(s=>s.trim()).filter(Boolean);
export function ruleError(r:Rule,all:Rule[],departments:string[]):string|undefined{
 const lo=cents(r.minimum),hi=cents(r.maximum),steps=roles(r.steps);
 if(!r.name||!departments.includes(r.department)||lo===null||hi===null||lo<1||hi<lo)return "Select a department and enter a positive inclusive PHP range.";
 if(!validDate(r.effectiveFrom)||!validDate(r.effectiveTo)||r.effectiveTo<r.effectiveFrom)return "Enter valid inclusive effective dates.";
 if(steps.length<1||steps.length>5||new Set(steps.map(s=>s.toLowerCase())).size!==steps.length||steps.some(s=>s.length>80))return "Enter 1–5 distinct fictional reviewer roles, one per line.";
 if(!["Draft","Active","Archived"].includes(r.status))return "Select a valid rule status.";
 if(all.some(x=>x.id!==r.id&&x.name.toLowerCase()===r.name.toLowerCase()))return "Rule name already exists; use a distinct version label.";
 const old=all.find(x=>x.id===r.id);
 if(old&&old.status!=="Draft"&&["name","department","minimum","maximum","effectiveFrom","effectiveTo","steps"].some(k=>old[k]!==r[k]))return "Published rules are immutable; archive and create a new version.";
 if(old?.status==="Archived"&&r.status!=="Archived")return "Archived rules cannot be reactivated.";
 if(old?.status==="Active"&&r.status==="Draft")return "Archive an active rule instead of returning it to draft.";
 if(r.status==="Active"&&all.some(x=>x.id!==r.id&&x.status==="Active"&&x.department===r.department&&x.effectiveFrom<=r.effectiveTo&&r.effectiveFrom<=x.effectiveTo&&(cents(x.minimum)??Infinity)<=hi&&lo<=(cents(x.maximum)??-1)))return "Active rules overlap for this department, amount and effective dates.";
 return undefined;
}
export function postedFor(b:BudgetLike,expenses:ExpenseLike[]){return expenses.filter(e=>e.status==="posted"&&e.budgetId===b.id&&e.department===b.department&&e.date.slice(0,7)===b.period);}
export function budgetPosition(b:BudgetLike,requests:RequestLike[],expenses:ExpenseLike[],exclude=""){
 const posted=postedFor(b,expenses);
 const used=b.usageMode==="linked"?posted.reduce((n,e)=>n+nc(e.amount),0):nc(b.used);
 let reserved=0,committed=0;const issues:string[]=[];
 for(const r of requests.filter(r=>r.id!==exclude&&r.type===prType&&r.route?.budgetId===b.id&&["Pending","Approved"].includes(r.status))){
  const t=r.route!;const spent=posted.filter(e=>e.requestId===r.id).reduce((n,e)=>n+nc(e.amount),0);
  if(t.department!==b.department||t.period!==b.period||r.department!==b.department||r.target.slice(0,7)!==b.period||cents(r.amount)!==t.amountCents||b.usageMode!=="linked"||b.status!=="Approved")issues.push(r.id+": budget or request scope changed");
  if(r.status==="Pending"){reserved+=t.amountCents;if(spent)issues.push(r.id+": pending request has posted expense");}
  else {committed+=Math.max(0,t.amountCents-spent);if(spent>t.amountCents)issues.push(r.id+": expenses exceed commitment");}
 }
 const allocation=nc(b.allocated);return {allocation,used,reserved,committed,available:allocation-used-reserved-committed,issues};
}
export function routeRequest(r:RequestLike,budgetId:string,rules:Rule[],budgets:BudgetLike[],requests:RequestLike[],expenses:ExpenseLike[],today:string,at:string):{route?:Route;error?:string}{
 const n=cents(r.amount);if(n===null||n<=0||!validDate(r.target))return {error:"Enter a positive PHP amount and valid target date."};
 const b=budgets.find(b=>b.id===budgetId);
 if(!b||b.status!=="Approved"||b.usageMode!=="linked"||b.department!==r.department||b.period!==r.target.slice(0,7))return {error:"Select an approved linked-expense budget for the department and target month."};
 const matches=rules.filter(x=>x.status==="Active"&&x.department===r.department&&x.effectiveFrom<=today&&today<=x.effectiveTo&&(cents(x.minimum)??Infinity)<=n&&n<=(cents(x.maximum)??-1));
 if(matches.length!==1)return {error:matches.length?"Overlapping routing rules; resolve configuration.":"No active sample route covers this department and amount. Configure a route first."};
 const rule=matches[0],steps=roles(rule.steps);
 if(ruleError(rule,rules,[r.department]))return {error:"Routing configuration is invalid; review it first."};
 const pos=budgetPosition(b,requests,expenses,r.id);
 if(pos.issues.length||pos.available<n)return {error:"Insufficient or inconsistent sample budget. Available: "+php(pos.available)+". No request reserved."};
 return {route:{ruleId:rule.id,ruleName:rule.name,revision:rule.revision||rule.id,budgetId:b.id,department:r.department,period:b.period,amountCents:n,steps,completed:0,submittedAt:at}};
}
export function decision(r:RequestLike,action:"Approved"|"Returned"|"Rejected",reviewer:string,budgets:BudgetLike[],requests:RequestLike[],expenses:ExpenseLike[]):{status?:string;route?:Route;error?:string}{
 if(r.status!=="Pending")return {error:"Request is no longer pending."};
 const t=r.route;
 if(!t)return action==="Returned"?{status:"Returned"}:{error:"Legacy unrouted PR must be returned and resubmitted under a configured route."};
 if(t.completed>=t.steps.length||reviewer!==t.steps[t.completed])return {error:"Select the current fictional reviewer role."};
 if(action!=="Approved")return {status:action,route:t};
 const b=budgets.find(x=>x.id===t.budgetId);
 if(!b||b.status!=="Approved"||b.usageMode!=="linked"||b.department!==t.department||b.period!==t.period||r.department!==t.department||r.target.slice(0,7)!==t.period||cents(r.amount)!==t.amountCents)return {error:"Budget or request scope changed; return and refile."};
 const pos=budgetPosition(b,requests,expenses);
 if(pos.issues.length||pos.available<0)return {error:"Budget no longer covers reservations and commitments. Resolve or return the request."};
 const next={...t,completed:t.completed+1};return {status:next.completed===next.steps.length?"Approved":"Pending",route:next};
}
export function budgetEditError(b:BudgetLike,requests:RequestLike[],expenses:ExpenseLike[]){
 if(!requests.some(r=>r.route?.budgetId===b.id&&["Pending","Approved"].includes(r.status)))return undefined;
 const p=budgetPosition(b,requests,expenses);
 if(p.issues.length||p.available<0)return "Budget change would invalidate an active PR reservation or commitment. Resolve it first.";
 return undefined;
}
export function expenseError(e:ExpenseLike,expenses:ExpenseLike[],budgets:BudgetLike[],requests:RequestLike[]){
 const r=requests.find(r=>r.id===e.requestId);
 if(e.requestId&&!r)return "Request reference is missing.";
 if(r?.type===prType){
  const t=r.route;
  if(r.status!=="Approved"||!t||e.budgetId!==t.budgetId||e.department!==t.department||e.date.slice(0,7)!==t.period)return "Select an approved routed PR and its exact budget, department and month.";
  const b=budgets.find(b=>b.id===t.budgetId);
  if(!b||b.status!=="Approved"||b.usageMode!=="linked")return "The PR budget is no longer eligible.";
  const used=expenses.filter(x=>x.id!==e.id&&x.requestId===r.id&&x.status==="posted").reduce((n,x)=>n+nc(x.amount),0);
  if(e.status==="posted"&&used+nc(e.amount)>t.amountCents)return "Posted expenses would exceed the approved PR amount.";
 }
 const affected=new Set([e.budgetId,expenses.find(x=>x.id===e.id)?.budgetId].filter(Boolean));
 const next=[...expenses.filter(x=>x.id!==e.id),e];
 for(const b of budgets.filter(b=>affected.has(b.id)&&b.usageMode==="linked")){
  if(!requests.some(r=>r.route?.budgetId===b.id&&["Pending","Approved"].includes(r.status)))continue;
  const p=budgetPosition(b,requests,next);
  if(p.issues.length||p.available<0)return "Expense change would exceed available budget or invalidate a PR commitment.";
 }
 return undefined;
}
// Best-effort stale-tab check, not transactional concurrency protection.
export function snapshotsCurrent(entries:[string,unknown[]][]){
 try{return entries.every(([key,rows])=>{const raw=localStorage.getItem(key);return raw===null||JSON.stringify(JSON.parse(raw))===JSON.stringify(rows);});}catch{return false;}
}

export function decisionMessage(r:RequestLike,action:"Approved"|"Returned"|"Rejected"){const t=r.route;if(action==="Returned"||action==="Rejected")return "Sample request "+action.toLowerCase()+(t?"; budget reservation released.":".");if(t&&r.status==="Pending")return "Step "+t.completed+" of "+t.steps.length+" approved. Next reviewer: "+t.steps[t.completed]+". PR remains Pending; reservation unchanged.";if(t&&r.status==="Approved")return "All "+t.steps.length+" approval steps completed. PR approved; reservation converted to commitment. No funds released.";return "Sample approval recorded. No actual approval occurred.";}
