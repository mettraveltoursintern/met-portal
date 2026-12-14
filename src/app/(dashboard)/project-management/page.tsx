"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
import {ListChecks,CircleCheck,Clock,AlertCircle,Plus,FileText,Download,Maximize2,Minimize2,Search} from "lucide-react";
import {Modal} from "@/components/ui/Modal";
import {useEmployees} from "@/lib/demo/hr";
import {useDepartments} from "@/lib/demo/master";
import {logRecordView,recordActivity} from "@/lib/activity-log";
import {useProjectWorkspace} from "@/lib/project-management/storage";
import {businessDate,canReschedule,scheduleWarnings,categories,conflicts,csvCell,dayDiff,metrics,nextCode,overdue,status,unfinished,type Task,type Project,type Workflow,type ScheduleDates} from "@/lib/project-management/model";
import styles from "./page.module.css";
import {GanttWorkspace} from "./GanttWorkspace";
const tabs=["Gantt Chart","Master Task List","Progress Reports"] as const;
type Tab=typeof tabs[number];
type Report={generated:string;today:string;scope:string;stats:ReturnType<typeof metrics>;rows:{title:string;owner:string;status:string;progress:number;end:string;daysLate:number;next:string}[]};
function download(name:string,body:string,mime:string){const url=URL.createObjectURL(new Blob([body],{type:mime}));const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export default function ProjectManagementPage(){
 const {data,error,save}=useProjectWorkspace();
 const [employees]=useEmployees(),[departments]=useDepartments();
 const [tab,setTab]=useState<Tab>("Gantt Chart"),[project,setProject]=useState(""),[assignee,setAssignee]=useState(""),[filter,setFilter]=useState(""),[query,setQuery]=useState("");
 const [today]=useState(()=>businessDate());
 const [expanded,setExpanded]=useState(false),[filtersOpen,setFiltersOpen]=useState(false);
 const expandRef=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(!expanded)return;const previous=document.body.style.overflow;document.body.style.overflow="hidden";expandRef.current?.focus();const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"&&!document.querySelector("[data-modal]:not(.motion-leaving)")){e.preventDefault();setExpanded(false);}};document.addEventListener("keydown",escape);return()=>{document.body.style.overflow=previous;document.removeEventListener("keydown",escape);};},[expanded]);
 const [draft,setDraft]=useState<Task|null>(null),[projectDraft,setProjectDraft]=useState<Project|null>(null),[message,setMessage]=useState(""),[report,setReport]=useState<Report|null>(null);
 const [editRevision,setEditRevision]=useState(0);
 const [schedule,setSchedule]=useState<{task:Task;dates:ScheduleDates;revision:number}|null>(null),[scheduleError,setScheduleError]=useState("");
 function requestSchedule(task:Task,dates:ScheduleDates){
  if(error||!canReschedule(task)||task.start===dates.start&&task.end===dates.end)return;
  setScheduleError("");setSchedule({task,dates,revision:data.revision});
 }
 function confirmSchedule(){
  if(!schedule)return;
  const old=data.tasks.find(t=>t.id===schedule.task.id);
  if(!old||!canReschedule(old)||data.revision!==schedule.revision||old.revision!==schedule.task.revision){setScheduleError("Workspace changed. Cancel and try again.");return;}
  const changed={...old,...schedule.dates,revision:old.revision+1,updatedAt:new Date().toISOString()};
  const issue=save({...data,tasks:data.tasks.map(t=>t.id===old.id?changed:t)},"Updated",old.id);
  if(issue)setScheduleError(issue);else setSchedule(null);
 }
 const owner=(id:string)=>id?employees.find(e=>e.id===id)?.name||"Unknown employee":"Unassigned";
 const projectName=(id:string)=>data.projects.find(p=>p.id===id)?.name||"Unknown project";
 const scope=data.tasks.filter(t=>!project||t.projectId===project);
 const stats=metrics(scope,data.tasks,today);
 const visible=scope.filter(t=>(!assignee||t.assigneeId===assignee)&&(!filter||(filter==="Overdue"?overdue(t,today):status(t,data.tasks)===filter))&&(!query||[t.title,t.code,owner(t.assigneeId),projectName(t.projectId)].join(" ").toLowerCase().includes(query.toLowerCase().trim())));

 function edit(t?:Task){
  setMessage("");setEditRevision(data.revision);
  if(t)logRecordView("Project Management",t.id);
  setDraft(t?{...t,dependencies:[...t.dependencies]}:{id:crypto.randomUUID(),code:nextCode(data.tasks),projectId:project||data.projects[0]?.id||"",title:"",assigneeId:"",departmentId:"",category:categories[0],priority:"Medium",start:today,end:today,progress:0,workflow:"active",dependencies:[],notes:"",blocker:"",completedAt:null,updatedAt:new Date().toISOString(),revision:1});
 }
 function editProject(p?:Project){setMessage("");setEditRevision(data.revision);setProjectDraft(p?{...p}:{id:crypto.randomUUID(),name:"",description:"",revision:1});}
 function submitTask(e:FormEvent){
  e.preventDefault();if(!draft)return;
  if(data.revision!==editRevision){setMessage("Workspace changed. Close and reopen this editor.");return;}
  const old=data.tasks.find(t=>t.id===draft.id);
  if(draft.assigneeId&&draft.assigneeId!==old?.assigneeId&&!employees.some(e=>e.id===draft.assigneeId&&e.status==="active")){setMessage("Choose an active employee or leave unassigned.");return;}
  if(draft.departmentId&&draft.departmentId!==old?.departmentId&&!departments.some(d=>d.id===draft.departmentId&&d.active)){setMessage("Choose an active department or leave unassigned.");return;}
  const stamp=new Date().toISOString();
  const t:Task={...draft,title:draft.title.trim(),completedAt:draft.progress===100?(old?.completedAt||stamp):null,updatedAt:stamp,revision:old?old.revision+1:1};
  const issue=save({...data,tasks:old?data.tasks.map(x=>x.id===t.id?t:x):[...data.tasks,t]},old?"Updated":"Created",t.id);
  if(issue)setMessage(issue);else{setDraft(null);setMessage("");}
 }
 function submitProject(e:FormEvent){
  e.preventDefault();if(!projectDraft)return;
  if(data.revision!==editRevision){setMessage("Workspace changed. Close and reopen this editor.");return;}
  const old=data.projects.find(p=>p.id===projectDraft.id),p={...projectDraft,name:projectDraft.name.trim(),revision:old?old.revision+1:1};
  const issue=save({...data,projects:old?data.projects.map(x=>x.id===p.id?p:x):[...data.projects,p]},old?"Updated":"Created",p.id);
  if(issue)setMessage(issue);else{setProjectDraft(null);setProject(p.id);setMessage("");}
 }
 function generate(){
  if(error)return;
  const rows=visible.map(t=>{const s=status(t,data.tasks),late=overdue(t,today),deps=unfinished(t,data.tasks).map(id=>data.tasks.find(p=>p.id===id)?.title||id);
   const next=[late?"Review missed deadline with assignee; "+(t.blocker||"confirm reason for delay."):"",deps.length?"Complete or resolve prerequisites: "+deps.join(", "):"",s==="Blocked"&&t.blocker?"Resolve recorded blocker: "+t.blocker:"",s==="Pending"?"Confirm start and ownership.":"",s==="On-going"?"Review progress and target date.":""].filter(Boolean).join(" ");
   return {title:t.title,owner:owner(t.assigneeId),status:s,progress:t.progress,end:t.end,daysLate:late?dayDiff(today,t.end):0,next};
  });
  const generated=new Date().toISOString();
  setReport({generated,today,scope:[project?projectName(project):"All projects",assignee?owner(assignee):"All assignees",filter||"All statuses",query.trim()?"Search: "+query.trim():""].filter(Boolean).join(" · "),stats:metrics(visible,data.tasks,today),rows});setExpanded(false);setTab("Progress Reports");
  recordActivity({action:"Created",module:"Project report (demo)",recordId:generated});
 }
 function exportTasks(){download("MET-demo-tasks.csv","\ufeff"+[["ID","Task","Project","Assignee","Start","Target","Progress %","Status","Dependencies"],...visible.map(t=>[t.code,t.title,projectName(t.projectId),owner(t.assigneeId),t.start,t.end,t.progress,status(t,data.tasks),t.dependencies.map(id=>data.tasks.find(p=>p.id===id)?.code||id).join("; ")])].map(r=>r.map(csvCell).join(",")).join("\r\n"),"text/csv;charset=utf-8");}
 function exportReport(){if(!report)return;const r=report;download("MET-demo-progress-report.txt",["MET Travels and Tours — DEMO progress report",r.scope,"Generated: "+r.generated+" | As of: "+r.today,"Tasks: "+r.stats.total+" | Completed: "+r.stats.done+" | Mean progress: "+(r.stats.progress===null?"N/A":r.stats.progress+"%"),...r.rows.map(x=>x.title+" | "+x.owner+" | "+x.status+" | "+x.progress+"% | Target "+x.end+(x.daysLate?" | "+x.daysLate+" days overdue":"")+(x.next?" | Next: "+x.next:""))].join("\n"),"text/plain;charset=utf-8");}
 const patch=(changes:Partial<Task>)=>setDraft(t=>t?{...t,...changes}:null);
 return <div className={styles.root}>
  <div className={styles.heading}><div><h1>Projects &amp; Assignments</h1><p>Plan, assign and monitor project deliverables.</p></div><div className={styles.actions}><button onClick={()=>editProject()} disabled={!!error}><Plus size={15}/> Project</button><button onClick={()=>edit()} disabled={!!error||!data.projects.length}><Plus size={15}/> Task</button><button className={styles.primary} onClick={generate} disabled={!!error}><FileText size={15}/> Generate Progress Report</button></div></div>
  <p className={styles.demo}>Demo workspace · Fictional assignments · Browser-local storage only. Do not enter confidential or actual personnel data.</p>
  {error&&<p role="alert" className={styles.error}>{error}</p>}
  <div className={styles.tabs} aria-label="Project views">{tabs.map(t=><button key={t} aria-pressed={t===tab} onClick={()=>setTab(t)}>{t}</button>)}</div>
  <div className={styles.stats}>
   {([{label:"Total",value:stats.total,icon:ListChecks,key:""},{label:"Completed",value:stats.done,icon:CircleCheck,key:"Completed"},{label:"On-going",value:stats.ongoing,icon:Clock,key:"On-going"},{label:"Overdue",value:stats.overdue,icon:AlertCircle,key:"Overdue"}]).map(k=><button key={k.label} data-tone={k.key} aria-pressed={filter===k.key} onClick={()=>{setFilter(k.key);if(tab==="Progress Reports")setTab("Gantt Chart");}}><k.icon size={16}/><strong>{k.value}</strong> {k.label}</button>)}
   <div className={styles.overall}><span>Progress</span><span className={styles.track} role="progressbar" aria-label="Overall project progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={stats.progress??undefined}><i style={{width:(stats.progress??0)+"%"}}/></span><strong>{stats.progress===null?"N/A":stats.progress+"%"}</strong></div>
  </div>
  {tab!=="Progress Reports"?<>
   <div className={styles.panel+(expanded?" "+styles.expanded:"")} aria-label={expanded?"Expanded project workspace":"Project workspace"}>
    <div className={styles.toolbar}>
     <div className={styles.searchWrap}><Search size={16} aria-hidden="true"/><input aria-label="Search tasks" placeholder="Search tasks…" value={query} onChange={e=>setQuery(e.target.value)}/></div>
     <select className={styles.projectSelect} aria-label="Project" value={project} onChange={e=>setProject(e.target.value)}><option value="">All projects</option>{data.projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
     {project&&<button onClick={()=>editProject(data.projects.find(p=>p.id===project))}>Edit project</button>}
     <button aria-expanded={filtersOpen} aria-controls="project-filters" onClick={()=>setFiltersOpen(v=>!v)}>Filters{assignee||filter?" ("+(Number(!!assignee)+Number(!!filter))+")":""}</button>
     <button onClick={exportTasks}><Download size={15}/> CSV</button>
     {expanded&&<button onClick={()=>edit()} disabled={!!error||!data.projects.length}><Plus size={15}/> Task</button>}
     {tab==="Gantt Chart"&&<button ref={expandRef} onClick={()=>setExpanded(v=>!v)} aria-label={expanded?"Exit expanded Gantt":"Expand Gantt"} aria-pressed={expanded}>{expanded?<Minimize2 size={16}/>:<Maximize2 size={16}/>} {expanded?"Exit expanded":"Expand"}</button>}
    </div>
    {filtersOpen&&<div id="project-filters" className={styles.filterRow}>
     <select aria-label="Assigned person" value={assignee} onChange={e=>setAssignee(e.target.value)}><option value="">All assignees</option>{employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select>
     <select aria-label="Status" value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All statuses</option>{["Completed","On-going","Pending","Blocked","On hold","Closed","Cancelled","Overdue"].map(s=><option key={s}>{s}</option>)}</select>
     <button onClick={()=>{setAssignee("");setFilter("");}}>Clear filters</button>
    </div>}
    {!filtersOpen&&(assignee||filter)&&<div className={styles.activeFilters}><span>Showing: {[assignee?owner(assignee):"",filter].filter(Boolean).join(" · ")}</span><button onClick={()=>{setAssignee("");setFilter("");}}>Clear</button></div>}
    {tab==="Gantt Chart"?<GanttWorkspace tasks={visible} all={data.tasks} projects={data.projects} owner={owner} today={today} onEdit={edit} onSchedule={requestSchedule} disabled={!!error}/>:<div className={styles.scroll}><table className={styles.table}><thead><tr><th>Task</th><th>Assigned person</th><th>Start</th><th>Target</th><th>Progress</th><th>Status</th><th>Dependencies</th><th>Category</th><th>Priority</th></tr></thead>
    <tbody>{visible.map(t=>{
     const s=status(t,data.tasks),late=overdue(t,today),clash=conflicts(t,data.tasks);
     return <tr key={t.id}><td><button className={styles.task} onClick={()=>edit(t)}>{t.title}{t.milestone?" ◆":""}</button><small>{t.code} · {projectName(t.projectId)}</small></td><td>{owner(t.assigneeId)}</td><td>{t.start}</td><td>{t.end}</td><td><div className={styles.rowProgress}><span className={styles.track}><i style={{width:t.progress+"%"}}/></span>{t.progress}%</div></td><td><span className={styles.status} data-status={s}>{s}</span>{late&&<small className={styles.late}>{dayDiff(today,t.end)}d overdue</small>}{clash.length>0&&<small className={styles.late}>Schedule conflict</small>}</td><td title={t.dependencies.map(id=>data.tasks.find(p=>p.id===id)?.title||id).join(", ")}>{t.dependencies.map(id=>data.tasks.find(p=>p.id===id)?.code||id).join(", ")||"—"}</td><td>{t.category}</td><td>{t.priority}</td></tr>;
    })}</tbody></table>{!visible.length&&<p className={styles.empty}>No matching tasks. Adjust filters or add an assignment.</p>}</div>}
   </div>
   <p className={styles.foot}>Overall progress is the equal-weight mean of active and on-hold tasks in the selected project scope. Status filters affect rows, not the toolbar. Overdue can overlap other statuses.</p>
  </>:<section className={styles.panel+" "+styles.report}>{report?<><div className={styles.heading}><div><h2>Progress report</h2><p>{report.scope} · As of {report.today}</p><p>Generated {report.generated} · Demo snapshot</p></div><button onClick={exportReport}><Download size={15}/> Export text</button></div><p><strong>{report.stats.total}</strong> tasks · {report.stats.done} completed · {report.stats.ongoing} ongoing · {report.stats.overdue} overdue · {report.stats.progress===null?"N/A":report.stats.progress+"%"} mean progress</p>{["Completed","On-going","Pending","Blocked","On hold","Closed","Cancelled","Delays","Next steps"].map(section=>{const rows=report.rows.filter(r=>section==="Delays"?r.daysLate>0:section==="Next steps"?!!r.next:r.status===section);return <div key={section}><h3>{section} ({rows.length})</h3>{rows.length?<ul>{rows.map((r,i)=><li key={i}>{r.title} · {r.owner} · {section==="Next steps"?r.next:r.progress+"% · Target "+r.end+(r.daysLate?" · "+r.daysLate+" days overdue":"")}</li>)}</ul>:<p>None in this scope.</p>}</div>;})}<p className={styles.foot}>This preview is a session snapshot, not saved report history. Generate again after editing tasks.</p></>:<p>No report generated. Use Generate Progress Report to preview the current filtered tasks.</p>}</section>}
  {schedule&&<Modal title="Confirm schedule change" size="md" onClose={()=>setSchedule(null)}>
   <div className={styles.scheduleConfirm}><strong>{schedule.task.title}</strong>
    <div className={styles.scheduleCompare}><div><span>Current dates</span><strong>{schedule.task.start} – {schedule.task.end}</strong></div><div><span>Proposed dates</span><strong>{schedule.dates.start} – {schedule.dates.end}</strong></div></div>
    {scheduleWarnings({...schedule.task,...schedule.dates},data.tasks).length>0&&<div className={styles.scheduleWarning}><strong>Dependency conflicts</strong><ul>{scheduleWarnings({...schedule.task,...schedule.dates},data.tasks).map(w=><li key={w}>{w}</li>)}</ul><p>Confirm only if this overlap is intentional.</p></div>}
    <p>Only this task will be rescheduled. Its progress and dependencies remain unchanged.</p>
    {scheduleError&&<p role="alert" className={styles.error}>{scheduleError}</p>}
    <div className={styles.actions}><button onClick={()=>setSchedule(null)}>Cancel</button><button className={styles.primary} onClick={confirmSchedule}>Confirm change</button></div>
   </div>
  </Modal>}
  {draft&&<Modal title={data.tasks.some(t=>t.id===draft.id)?"Edit task":"Add task"} size="lg" onClose={()=>setDraft(null)}><form className={styles.form} onSubmit={submitTask}>
   {data.tasks.some(t=>t.id===draft.id)&&<p className={styles.full+" "+styles.detailSummary}>Saved status: {status(data.tasks.find(t=>t.id===draft.id)!,data.tasks)}{overdue(data.tasks.find(t=>t.id===draft.id)!,today)?" · Overdue":""}{conflicts(data.tasks.find(t=>t.id===draft.id)!,data.tasks).length?" · Schedule conflict":""}</p>}
   <label className={styles.full}>Task name<input required value={draft.title} onChange={e=>patch({title:e.target.value})}/></label>
   <label>Project<select required value={draft.projectId} onChange={e=>patch({projectId:e.target.value,dependencies:[]})}>{data.projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
   <label>Assigned person<select value={draft.assigneeId} onChange={e=>patch({assigneeId:e.target.value})}><option value="">Unassigned</option>{draft.assigneeId&&!employees.some(e=>e.id===draft.assigneeId)&&<option value={draft.assigneeId}>Unknown employee</option>}{employees.map(e=><option key={e.id} value={e.id} disabled={e.status!=="active"&&e.id!==draft.assigneeId}>{e.name}{e.status!=="active"?" ("+e.status+")":""}</option>)}</select></label>
   <label>Department<select value={draft.departmentId} onChange={e=>patch({departmentId:e.target.value})}><option value="">Unassigned</option>{draft.departmentId&&!departments.some(d=>d.id===draft.departmentId)&&<option value={draft.departmentId}>Unknown department</option>}{departments.map(d=><option key={d.id} value={d.id} disabled={!d.active&&d.id!==draft.departmentId}>{d.name}</option>)}</select></label>
   <label>Category<select value={draft.category} onChange={e=>patch({category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
   <label>Start date<input type="date" required value={draft.start} onChange={e=>patch({start:e.target.value,...(draft.milestone?{end:e.target.value}:{})})}/></label>
   <label>Target completion<input type="date" required readOnly={!!draft.milestone} min={draft.start} value={draft.end} onChange={e=>patch({end:e.target.value})}/></label>
   <label className={styles.check+" "+styles.full}><input type="checkbox" checked={!!draft.milestone} onChange={e=>patch({milestone:e.target.checked,...(e.target.checked?{end:draft.start}:{})})}/> Milestone (single-date deliverable)</label>
   <label>Progress %<input type="number" required min={0} max={100} step={1} value={Number.isNaN(draft.progress)?"":draft.progress} onChange={e=>patch({progress:e.target.valueAsNumber})}/></label>
   <label>Priority<select value={draft.priority} onChange={e=>patch({priority:e.target.value as Task["priority"]})}>{["Low","Medium","High"].map(p=><option key={p}>{p}</option>)}</select></label>
   <label>Workflow<select value={draft.workflow} onChange={e=>patch({workflow:e.target.value as Workflow})}><option value="active">Active (automatic status)</option><option value="on_hold">On hold</option><option value="closed">Closed</option><option value="cancelled">Cancelled</option></select></label>
   <label>Blocker reason<input value={draft.blocker} onChange={e=>patch({blocker:e.target.value})}/></label>
   <fieldset className={styles.full}><legend>Prerequisite tasks</legend>{data.tasks.filter(t=>t.id!==draft.id&&t.projectId===draft.projectId).map(t=><label className={styles.check} key={t.id}><input type="checkbox" checked={draft.dependencies.includes(t.id)} onChange={e=>patch({dependencies:e.target.checked?[...draft.dependencies,t.id]:draft.dependencies.filter(id=>id!==t.id)})}/>{t.code} · {t.title}</label>)}</fieldset>
   <label className={styles.full}>Notes<textarea rows={3} value={draft.notes} onChange={e=>patch({notes:e.target.value})}/></label>
   {scheduleWarnings(draft,data.tasks).length>0&&<div className={styles.full+" "+styles.scheduleWarning}><strong>Potential schedule conflicts</strong><ul>{scheduleWarnings(draft,data.tasks).map(w=><li key={w}>{w}</li>)}</ul><p>Review these dates before saving. Related tasks will not be moved automatically.</p></div>}
   {message&&<p className={styles.error+" "+styles.full} role="alert">{message}</p>}<div className={styles.actions+" "+styles.full}><button type="button" onClick={()=>setDraft(null)}>Cancel</button><button type="submit" className={styles.primary}>Save task</button></div>
  </form></Modal>}
  {projectDraft&&<Modal title={data.projects.some(p=>p.id===projectDraft.id)?"Edit project":"New project"} onClose={()=>setProjectDraft(null)}><form className={styles.form} onSubmit={submitProject}><label className={styles.full}>Project name<input required value={projectDraft.name} onChange={e=>setProjectDraft({...projectDraft,name:e.target.value})}/></label><label className={styles.full}>Description<textarea value={projectDraft.description} onChange={e=>setProjectDraft({...projectDraft,description:e.target.value})}/></label>{message&&<p role="alert" className={styles.error+" "+styles.full}>{message}</p>}<div className={styles.actions+" "+styles.full}><button type="button" onClick={()=>setProjectDraft(null)}>Cancel</button><button type="submit" className={styles.primary}>Save project</button></div></form></Modal>}
 </div>;
}
