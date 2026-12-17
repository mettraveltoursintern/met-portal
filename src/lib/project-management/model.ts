export const categories = ["Operations & Admin", "Business Development", "Trackers & Links", "Compliance", "Finance", "Admin"] as const;
export type Workflow = "active" | "on_hold" | "closed" | "cancelled";
export type Task = {
  id: string; code: string; projectId: string; title: string; assigneeId: string;
  departmentId: string; category: string; priority: "Low" | "Medium" | "High";
  start: string; end: string; progress: number; workflow: Workflow;
  dependencies: string[]; notes: string; blocker: string; completedAt: string | null;
  updatedAt: string; revision: number; milestone?: boolean;
};
export type Project = { id: string; name: string; description: string; revision: number };
export type Workspace = { version: 1; revision: number; projects: Project[]; tasks: Task[] };
export type Status = "Completed" | "On-going" | "Pending" | "Blocked" | "On hold" | "Closed" | "Cancelled";
export function businessDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {timeZone:"Asia/Manila",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
  const part=(type:string)=>parts.find(p=>p.type===type)?.value;
  return [part("year"),part("month"),part("day")].join("-");
}
export function validDate(value:string) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d=new Date(value+"T00:00:00Z");
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0,10)===value;
}
export function dayDiff(a:string,b:string) { return Math.round((Date.parse(a+"T00:00:00Z")-Date.parse(b+"T00:00:00Z"))/86400000); }
export function addDays(a:string,n:number) { return new Date(Date.parse(a+"T00:00:00Z")+n*86400000).toISOString().slice(0,10); }
export function completed(t:Task) { return t.workflow==="active" && t.progress===100 && !!t.completedAt; }
export function unfinished(t:Task, all:Task[]) { return t.dependencies.filter(id=>!all.some(p=>p.id===id&&completed(p))); }
export function status(t:Task,all:Task[]):Status {
  if(t.workflow==="cancelled")return "Cancelled";
  if(t.workflow==="closed")return "Closed";
  if(completed(t))return "Completed";
  if(t.workflow==="on_hold")return "On hold";
  if(t.blocker.trim()||unfinished(t,all).length)return "Blocked";
  return t.progress>0?"On-going":"Pending";
}
export function overdue(t:Task,today:string) { return (t.workflow==="active"||t.workflow==="on_hold")&&!completed(t)&&t.end<today; }
export function conflicts(t:Task,all:Task[]) {
  return all.filter(p=>t.dependencies.includes(p.id)&&!completed(p)&&t.start<=p.end);
}
export function metrics(tasks:Task[],all:Task[],today:string) {
  const included=tasks.filter(t=>t.workflow!=="closed"&&t.workflow!=="cancelled");
  return { total:tasks.length, done:tasks.filter(completed).length,
    ongoing:tasks.filter(t=>status(t,all)==="On-going").length,
    overdue:tasks.filter(t=>overdue(t,today)).length,
    progress:included.length?Math.round(included.reduce((n,t)=>n+t.progress,0)/included.length):null };
}
export function validateWorkspace(w:Workspace):string|null {
  if(w.version!==1||!Number.isInteger(w.revision)||w.revision<0||!Array.isArray(w.projects)||!Array.isArray(w.tasks))return "Unsupported workspace format.";
  const projectIds=new Set<string>(),projectNames=new Set<string>(), ids=new Set<string>(),codes=new Set<string>();
  for(const p of w.projects) {
    if(!p||typeof p.id!=="string"||!p.id||typeof p.name!=="string"||!p.name.trim()||typeof p.description!=="string"||!Number.isInteger(p.revision)||p.revision<1||projectIds.has(p.id)||projectNames.has(p.name.trim().toLowerCase()))return "Invalid or duplicate project.";
    projectIds.add(p.id);projectNames.add(p.name.trim().toLowerCase());
  }
  for(const t of w.tasks) {
    if(!t||typeof t.id!=="string"||!t.id||typeof t.code!=="string"||!t.code||ids.has(t.id)||codes.has(t.code)||!projectIds.has(t.projectId))return "Invalid or duplicate task or missing project.";
    ids.add(t.id);codes.add(t.code);
    if(typeof t.title!=="string"||!t.title.trim()||typeof t.assigneeId!=="string"||typeof t.departmentId!=="string"||typeof t.notes!=="string"||typeof t.blocker!=="string"||!categories.some(c=>c===t.category)||!["Low","Medium","High"].includes(t.priority)||!["active","on_hold","closed","cancelled"].includes(t.workflow)||!Number.isInteger(t.revision)||t.revision<1||!Number.isFinite(Date.parse(t.updatedAt)))return "Invalid task fields.";
    if(!validDate(t.start)||!validDate(t.end)||t.end<t.start)return "Enter valid dates; target completion cannot precede start.";
    if(t.milestone!==undefined&&typeof t.milestone!=="boolean")return "Invalid milestone type.";
    if(t.milestone&&t.start!==t.end)return "Milestones must have a single date.";
    if(!Number.isInteger(t.progress)||t.progress<0||t.progress>100)return "Progress must be an integer from 0 to 100.";
    if(t.progress===100?(!completed(t)||!Number.isFinite(Date.parse(t.completedAt||""))||!!t.blocker.trim()):t.completedAt!==null)return "Completion, progress and blockers must agree.";
    if(!Array.isArray(t.dependencies)||new Set(t.dependencies).size!==t.dependencies.length||t.dependencies.includes(t.id))return "Duplicate or self dependency.";
  }
  const byId=new Map(w.tasks.map(t=>[t.id,t]));
  for(const t of w.tasks)for(const id of t.dependencies) {
    const p=byId.get(id);
    if(!p||p.projectId!==t.projectId)return "Dependencies must reference an existing task in the same project.";
  }
  const visiting=new Set<string>(),visited=new Set<string>();
  function cycle(id:string):boolean {
    if(visiting.has(id))return true;
    if(visited.has(id))return false;
    visiting.add(id);
    if(byId.get(id)!.dependencies.some(cycle))return true;
    visiting.delete(id);visited.add(id);return false;
  }
  if(w.tasks.some(t=>cycle(t.id)))return "Circular dependency detected.";
  if(w.tasks.some(t=>completed(t)&&unfinished(t,w.tasks).length))return "Completed tasks require completed prerequisites. Reopen dependent tasks first.";
  return null;
}
export function parseWorkspace(raw:string):Workspace {
  const w=JSON.parse(raw) as Workspace;
  if(!w||typeof w!=="object")throw new Error("Invalid workspace.");
  const problem=validateWorkspace(w);
  if(problem)throw new Error(problem);
  return w;
}
export const emptyWorkspace:Workspace={version:1,revision:0,projects:[],tasks:[]};
export function seedWorkspace():Workspace {
  const projectId="demo-event", project2="demo-operations", stamp="2026-12-14T00:00:00Z";
  const base={departmentId:"",category:"Operations & Admin",priority:"Medium" as const,workflow:"active" as const,notes:"",blocker:"",updatedAt:stamp,revision:1};
  const make=(n:number,projectId:string,title:string,assigneeId:string,start:string,end:string,progress:number,dependencies:string[]=[],notes=""):Task=>({...base,id:"demo-"+n,code:"T-"+String(n).padStart(3,"0"),projectId,title,assigneeId,start,end,progress,dependencies,notes,completedAt:progress===100?stamp:null});
  return {version:1,revision:0,projects:[{id:projectId,name:"Sample event preparation",description:"Fictional project",revision:1},{id:project2,name:"Sample operations",description:"Fictional project",revision:1}],tasks:[
    make(1,projectId,"Confirm event requirements","torres-m","2026-12-07","2026-12-08",100),
    make(2,projectId,"Request supplier quotations","reyes-a","2026-12-09","2026-12-16",65,["demo-1"]),
    make(3,projectId,"Prepare event proposal","bautista-j","2026-12-17","2026-12-20",0,["demo-2"]),
    make(4,projectId,"Management review","garcia-e","2026-12-21","2026-12-22",0,["demo-3"]),
    make(5,project2,"Review operating checklist","delacruz-j","2026-12-07","2026-12-10",100),
    make(6,project2,"Update documentation","cruz-r","2026-12-09","2026-12-12",45),
    make(7,project2,"Prepare internal handoff","santos-m","2026-12-16","2026-12-19",0,["demo-6"]),
    make(8,project2,"Schedule team review","","2026-12-22","2026-12-23",0)
  ]};
}
/** Remove only this task; surviving tasks retain their dates and progress. */
export function removeTask(w:Workspace,id:string,stamp:string):Workspace {
  if(!w.tasks.some(t=>t.id===id))return w;
  return {...w,tasks:w.tasks.filter(t=>t.id!==id).map(t=>t.dependencies.includes(id)?
    {...t,dependencies:t.dependencies.filter(dep=>dep!==id),revision:t.revision+1,updatedAt:stamp}:t)};
}
/** All tasks and dependencies of the deleted project are removed together. */
export function removeProject(w:Workspace,id:string):Workspace {
  if(!w.projects.some(p=>p.id===id))return w;
  return {...w,projects:w.projects.filter(p=>p.id!==id),tasks:w.tasks.filter(t=>t.projectId!==id)};
}
export function nextCode(tasks:Task[]) { return "T-"+String(Math.max(0,...tasks.map(t=>Number(t.code.replace(/^T-/,""))||0))+1).padStart(3,"0"); }
export function csvCell(value:unknown) { const s=String(value??"");return '"'+(/^\s*[=+\-@]|^[\t\r\n]/.test(s)?"'"+s:s).replaceAll('"','""')+'"'; }

export type ScheduleMode="move"|"start"|"end";
export type ScheduleDates={start:string;end:string};
export function canReschedule(t:Task){return (t.workflow==="active"||t.workflow==="on_hold")&&!completed(t);}
export function shiftSchedule(t:Task,mode:ScheduleMode,delta:number):ScheduleDates {
  if(!Number.isSafeInteger(delta)||!canReschedule(t))return {start:t.start,end:t.end};
  if(t.milestone||mode==="move")return {start:addDays(t.start,delta),end:addDays(t.end,delta)};
  if(mode==="start")return {start:addDays(t.start,Math.min(delta,dayDiff(t.end,t.start))),end:t.end};
  return {start:t.start,end:addDays(t.end,Math.max(delta,dayDiff(t.start,t.end)))};
}
export function scheduleWarnings(candidate:Task,all:Task[]):string[]{
  const next=all.map(t=>t.id===candidate.id?candidate:t);
  if(!next.some(t=>t.id===candidate.id))next.push(candidate);
  return next.flatMap(t=>t.id!==candidate.id&&!t.dependencies.includes(candidate.id)?[]:conflicts(t,next)
    .filter(p=>t.id===candidate.id||p.id===candidate.id)
    .map(p=>p.code+" "+p.title+" ends "+p.end+"; "+t.code+" "+t.title+" starts "+t.start+"."));
}
