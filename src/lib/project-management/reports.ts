import {businessDate,validDate,addDays,dayDiff,metrics,status,overdue,unfinished,conflicts,type Workspace,type Status} from "./model";
export type ReportFilters={project:string;department:string;employee:string;from:string;to:string};
export const emptyFilters:ReportFilters={project:"",department:"",employee:"",from:"",to:""};
export type DirectoryEntry={id:string;name:string};
export type ReportRow={id:string;code:string;title:string;project:string;department:string;owner:string;start:string;end:string;completed:string;progress:number;status:Status;milestone:boolean;daysLate:number;dependencies:string;blocker:string;conflict:string;next:string};
export type ReportGroup={name:string;total:number;done:number;overdue:number;progress:number|null};
export type Report={version:1;id:string;displayName?:string;generated:string;today:string;revision:number;filters:ReportFilters;scope:string;stats:ReturnType<typeof metrics>;rows:ReportRow[];projects:ReportGroup[];departments:ReportGroup[];employees:ReportGroup[]};
const label=(list:DirectoryEntry[],id:string,empty:string)=>id?(list.find(x=>x.id===id)?.name||"Unknown ("+id+")"):empty;
export function filterIssue(f:ReportFilters){return (f.from&&!validDate(f.from))||(f.to&&!validDate(f.to))||(f.from&&f.to&&f.from>f.to)?"Enter a valid reporting period.":null;}
export function buildReport(w:Workspace,f:ReportFilters,employees:DirectoryEntry[],departments:DirectoryEntry[],id:string,now:Date):Report{
 const issue=filterIssue(f);if(issue)throw Error(issue);
 const today=businessDate(now),all=w.tasks;
 const selected=all.filter(t=>(!f.project||t.projectId===f.project)&&(!f.employee||t.assigneeId===f.employee)&&(!f.department||t.departmentId===f.department)&&(((!f.from||t.end>=f.from)&&(!f.to||t.start<=f.to))||(!!t.completedAt&&(!f.from||businessDate(new Date(t.completedAt))>=f.from)&&(!f.to||businessDate(new Date(t.completedAt))<=f.to))));
 const rows:ReportRow[]=selected.map(t=>{
  const s=status(t,all),late=overdue(t,today),open=unfinished(t,all),conflict=conflicts(t,all),active=!["Completed","Closed","Cancelled"].includes(s);
  const names=(ids:string[])=>ids.map(id=>{const p=all.find(x=>x.id===id);return p?p.code+" "+p.title:id;}).join("; ");
  const next=active?[late?"Review overdue deadline; "+(t.blocker?"confirm recorded blocker.":"reason not recorded."):"",!t.assigneeId?"Assign an owner.":"",open.length?"Resolve prerequisites: "+names(open)+".":"",t.blocker.trim()?"Review recorded blocker: "+t.blocker+".":"",conflict.length?"Review dependency dates.":"",s==="Pending"?"Confirm start plan.":"",s==="On-going"?"Review remaining work and deadline.":"",s==="On hold"?"Confirm conditions for resuming.":""]:[]; 
  return {id:t.id,code:t.code,title:t.title,project:label(w.projects,t.projectId,"Unassigned"),department:label(departments,t.departmentId,"Unassigned"),owner:label(employees,t.assigneeId,"Unassigned"),start:t.start,end:t.end,completed:t.completedAt?businessDate(new Date(t.completedAt)):"",progress:t.progress,status:s,milestone:!!t.milestone,daysLate:late?dayDiff(today,t.end):0,dependencies:names(t.dependencies),blocker:t.blocker,conflict:names(conflict.map(p=>p.id)),next:next.filter(Boolean).join(" ")};
 });
 const groups=(key:"projectId"|"departmentId"|"assigneeId",list:DirectoryEntry[])=>Array.from(new Set(selected.map(t=>t[key]))).map(id=>{const m=metrics(selected.filter(t=>t[key]===id),all,today);return {name:label(list,id,"Unassigned"),total:m.total,done:m.done,overdue:m.overdue,progress:m.progress};});
 const scope=[f.project?label(w.projects,f.project,""):"All projects",f.department?label(departments,f.department,""):"All departments",f.employee?label(employees,f.employee,""):"All employees",f.from||f.to?(f.from||"Any start")+" to "+(f.to||"Any end"):"All dates"].join(" · ");
 return {version:1,id,generated:now.toISOString(),today,revision:w.revision,filters:{...f},scope,stats:metrics(selected,all,today),rows,projects:groups("projectId",w.projects),departments:groups("departmentId",departments),employees:groups("assigneeId",employees)};
}
export function sections(r:Report):{title:string;rows:ReportRow[]}[]{
 const inPeriod=(date:string)=>!!date&&(!r.filters.from||date>=r.filters.from)&&(!r.filters.to||date<=r.filters.to);
 return [{title:"Accomplishments in reporting period",rows:r.rows.filter(x=>x.status==="Completed"&&inPeriod(x.completed))},
 {title:"Completed outside reporting period",rows:r.rows.filter(x=>x.status==="Completed"&&!inPeriod(x.completed))},
 {title:"Ongoing assignments",rows:r.rows.filter(x=>x.status==="On-going")},
 {title:"Pending assignments",rows:r.rows.filter(x=>x.status==="Pending")},
 {title:"Blocked and on hold",rows:r.rows.filter(x=>["Blocked","On hold"].includes(x.status))},
 {title:"Delays",rows:r.rows.filter(x=>x.daysLate>0).sort((a,b)=>b.daysLate-a.daysLate)},
 {title:"Dependency conflicts",rows:r.rows.filter(x=>x.conflict&& !["Completed","Closed","Cancelled"].includes(x.status))},
 {title:"Milestones",rows:r.rows.filter(x=>x.milestone)},
 {title:"Upcoming deadlines (next 7 days)",rows:r.rows.filter(x=>!["Completed","Closed","Cancelled"].includes(x.status)&&x.end>=r.today&&x.end<=addDays(r.today,7)).sort((a,b)=>a.end.localeCompare(b.end))},
 {title:"Closed and cancelled",rows:r.rows.filter(x=>["Closed","Cancelled"].includes(x.status))},
 {title:"Recommended next steps",rows:r.rows.filter(x=>x.next)}];
}
export function executiveSummary(r:Report){
 const s=r.stats;return s.total===0?"No tasks match the selected scope.":s.total+" tasks in scope; "+s.done+" completed, "+s.ongoing+" ongoing, "+r.rows.filter(x=>x.status==="Pending").length+" pending, "+r.rows.filter(x=>x.status==="Blocked").length+" blocked and "+s.overdue+" overdue. Mean task progress is "+(s.progress===null?"not applicable":s.progress+"%")+". Overdue is an independent warning and may overlap other statuses.";
}
export const reportBasis="Current saved state at generation (Manila business date), not a historical as-of reconstruction. Period includes planned-date overlap or recorded completion in the period. Mean progress equally weights active/on-hold tasks; closed/cancelled excluded.";
export const rowHeaders=["Code","Task","Project","Department","Assignee","Start","Target","Completed date","Progress (%)","Status","Milestone","Days overdue","Prerequisites","Recorded blocker","Conflicts","Next steps"];
export function rowValues(x:ReportRow):(string|number)[]{return [x.code,x.title,x.project,x.department,x.owner,x.start,x.end,x.completed,x.progress,x.status,x.milestone?"Yes":"No",x.daysLate,x.dependencies,x.blocker,x.conflict,x.next];}
export function rowDescription(x:ReportRow){return x.code+" · "+x.title+" | "+x.owner+" | "+x.status+" · "+x.progress+"% | "+x.start+" – "+x.end+(x.completed?" | Completed "+x.completed:"")+(x.daysLate?" | "+x.daysLate+" days overdue; recorded blocker: "+(x.blocker||"Not recorded"):"")+(x.dependencies?" | Prerequisites: "+x.dependencies:"")+(x.conflict?" | Conflict: "+x.conflict:"")+(x.next?" | Next: "+x.next:"");}

export function reportName(r:Report){return r.displayName?.trim()||"Project Progress Report";}
export function reportTimestamp(value:string){
 const d=new Date(value);
 return Number.isFinite(d.getTime())?new Intl.DateTimeFormat("en-PH",{timeZone:"Asia/Manila",year:"numeric",month:"short",day:"numeric",hour:"numeric",minute:"2-digit",second:"2-digit",hour12:true}).format(d)+" PHT":"Unknown generation time";
}
export type HistoryFilters={query:string;project:string;department:string;from:string;to:string;sort:"newest"|"oldest"};
export const emptyHistoryFilters:HistoryFilters={query:"",project:"",department:"",from:"",to:"",sort:"newest"};
export function filterHistory(history:Report[],f:HistoryFilters){
 const q=f.query.trim().toLowerCase();
 return history.filter(r=>{
  const date=r.today;
  return (!q||[reportName(r),r.scope,r.today,reportTimestamp(r.generated),r.id].join(" ").toLowerCase().includes(q))
   &&(!f.project||(f.project==="__all__"?!r.filters.project:r.filters.project===f.project))
   &&(!f.department||(f.department==="__all__"?!r.filters.department:r.filters.department===f.department))
   &&(!f.from||date>=f.from)&&(!f.to||date<=f.to);
 }).sort((a,b)=>(Date.parse(b.generated)-Date.parse(a.generated))*(f.sort==="newest"?1:-1)||a.id.localeCompare(b.id));
}
