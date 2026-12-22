"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
import {Plus,FileText,Download,Maximize2,Minimize2} from "lucide-react";
import {Toolbar} from "@/components/data/Toolbar";
import {CompactTabs,NestedTabsContext} from "@/components/data/CompactNavigation";
import toolbar from "@/components/data/Toolbar.module.css";
import shared from "@/components/data/OperationalDraft.module.css";
import {Modal} from "@/components/ui/Modal";
import {useEmployees} from "@/lib/demo/hr";
import {useDepartments} from "@/lib/demo/master";
import {logRecordView} from "@/lib/activity-log";
import {useProjectWorkspace} from "@/lib/project-management/storage";
import {businessDate,canReschedule,scheduleWarnings,categories,conflicts,csvCell,dayDiff,metrics,nextCode,overdue,status,completed as isDone,type Task,type Project,type Workflow,type ScheduleDates} from "@/lib/project-management/model";
import styles from "./page.module.css";
import {GanttWorkspace} from "./GanttWorkspace";
import {ReportWorkspace} from "./ReportWorkspace";
import {buildReport,emptyFilters,type Report} from "@/lib/project-management/reports";
import {useReportHistory} from "@/lib/project-management/report-history";
import { DateInput } from "@/components/ui/DateInput";
import {Dashboard,Pair,Card,KpiRow,Kpi,Delta,PlanDelta,Headline,ColumnChart,LineChart,alignMonths,TintList} from "@/components/summary/Summary";
import {count,compare,monthSeries,monthName} from "@/lib/executive-summary";
import {Select} from "@/components/ui/Select";
const tabs=["Overview","Gantt Chart","Master Task List","Progress Reports","Report History"] as const;
type Tab=typeof tabs[number];
const tones:Record<string,string>={Completed:"green","On-going":"brand",Blocked:"yellow","On hold":"yellow"};
function download(name:string,body:string,mime:string){const url=URL.createObjectURL(new Blob([body],{type:mime}));const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
/** Tasks completed minus tasks due: behind is flagged, ahead or on track is not. */
function scheduleChip(due:number|null,done:number){if(due===null)return <Delta tone="neutral">Nothing due</Delta>;const d=done-due;return d===0?<Delta tone="good">On track</Delta>:<Delta tone={d<0?"bad":"good"} dir={d<0?"down":"up"}>{Math.abs(d)} {d<0?"behind":"ahead"}</Delta>;}
export default function ProjectManagementPage(){
 const {data,error,save}=useProjectWorkspace();
 const [employees]=useEmployees(),[departments]=useDepartments();
 const reportEmployees=employees.map(e=>({id:e.id,name:e.name||e.id}));
 const {saveReport}=useReportHistory();
 const [initialReport,setInitialReport]=useState<Report|null>(null),[initialMessage,setInitialMessage]=useState("");
 const [tab,setTab]=useState<Tab>("Overview"),[project,setProject]=useState(""),[assignee,setAssignee]=useState(""),[filter,setFilter]=useState(""),[query,setQuery]=useState("");
 const [today]=useState(()=>businessDate());
 const [expanded,setExpanded]=useState(false);
 const expandRef=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(!expanded)return;const previous=document.body.style.overflow;document.body.style.overflow="hidden";expandRef.current?.focus();const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"&&!document.querySelector("[data-modal]:not(.motion-leaving)")){e.preventDefault();setExpanded(false);}};document.addEventListener("keydown",escape);return()=>{document.body.style.overflow=previous;document.removeEventListener("keydown",escape);};},[expanded]);
 const [draft,setDraft]=useState<Task|null>(null),[projectDraft,setProjectDraft]=useState<Project|null>(null),[message,setMessage]=useState(""),[reportRequest,setReportRequest]=useState(0);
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
 const timeline=(()=>{const live=scope.filter(t=>t.workflow!=="closed"&&t.workflow!=="cancelled"),due=live.filter(t=>t.end<=today),done=live.filter(isDone),by=(name:string)=>live.filter(t=>status(t,data.tasks)===name).length;
  const c=compare(due.length||null,done.length,"completion");
  return {byMonth:[monthSeries(live.map(t=>({date:t.end,value:1}))),monthSeries(live.filter(isDone).map(t=>({date:t.end,value:1})))],live:live.length,due:due.length,done:done.length,late:live.filter(t=>overdue(t,today)).length,compare:c,mix:{Completed:by("Completed"),"On-going":by("On-going"),Pending:by("Pending"),Blocked:by("Blocked"),"On hold":by("On hold")},
   projects:data.projects.filter(p=>!project||p.id===project).map(p=>{const mine=live.filter(t=>t.projectId===p.id);if(!mine.length)return null;const dueHere=mine.filter(t=>t.end<=today).length,avg=Math.round(mine.reduce((n,t)=>n+t.progress,0)/mine.length);return {key:p.id,label:p.name,name:p.name,tasks:mine.length,avg,plan:dueHere||null,actual:mine.filter(isDone).length};}).filter((r):r is NonNullable<typeof r>=>r!==null)};})();
 const worstProject=timeline.projects.slice().sort((a,b)=>(a.actual-(a.plan??0))-(b.actual-(b.plan??0))||a.avg-b.avg)[0]?.key;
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
 function generate(){if(error)return;const r=buildReport(data,{...emptyFilters,project,employee:assignee},reportEmployees,departments,crypto.randomUUID(),new Date());setInitialReport(r);setInitialMessage(saveReport(r)||"Report generated and saved in this browser.");setExpanded(false);setReportRequest(n=>n+1);setTab("Progress Reports");}
 function exportTasks(){download("MET-demo-tasks.csv","\ufeff"+[["ID","Task","Project","Assignee","Start","Target","Progress %","Status","Dependencies"],...visible.map(t=>[t.code,t.title,projectName(t.projectId),owner(t.assigneeId),t.start,t.end,t.progress,status(t,data.tasks),t.dependencies.map(id=>data.tasks.find(p=>p.id===id)?.code||id).join("; ")])].map(r=>r.map(csvCell).join(",")).join("\r\n"),"text/csv;charset=utf-8");}
 const patch=(changes:Partial<Task>)=>setDraft(t=>t?{...t,...changes}:null);
 return <div className={styles.root}>
  <div className={shared.header}><div><h1>Projects &amp; Assignments</h1><p>Plan, assign and monitor project deliverables.</p></div><div className={styles.actions}><button className={toolbar.secondary} onClick={()=>editProject()} disabled={!!error}><Plus size={16} aria-hidden="true"/>Project</button><button className={toolbar.secondary} onClick={()=>edit()} disabled={!!error||!data.projects.length}><Plus size={16} aria-hidden="true"/>Task</button>{tab!=="Progress Reports"&&tab!=="Report History"&&<button className={toolbar.primary} onClick={generate} disabled={!!error}><FileText size={16} aria-hidden="true"/>Generate Progress Report</button>}</div></div>
  <p className={shared.notice}>Demo workspace · Fictional assignments · Browser-local storage only. Do not enter confidential or actual personnel data.</p>
  {error&&<p role="alert" className={shared.msgError}>{error}</p>}
  <CompactTabs label="Project views" items={tabs.map(t=>({value:t,label:t}))} value={tab} onChange={t=>setTab(t as Tab)}/>
  {tab!=="Overview"&&<div className={styles.summary}>
   <NestedTabsContext.Provider value={1}><CompactTabs label="Task status" value={filter||"all"} onChange={v=>{setFilter(v==="all"?"":v);if(tab==="Progress Reports"||tab==="Report History")setTab("Gantt Chart");}} items={[{value:"all",label:"Total",count:stats.total},{value:"Completed",label:"Completed",count:stats.done},{value:"On-going",label:"On-going",count:stats.ongoing},{value:"Overdue",label:"Overdue",count:stats.overdue}]}/></NestedTabsContext.Provider>
   <div className={styles.overall}><span>Progress</span><span className={styles.track} role="progressbar" aria-label="Overall project progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={stats.progress??undefined}><i style={{width:(stats.progress??0)+"%"}}/></span><strong>{stats.progress===null?"N/A":stats.progress+"%"}</strong></div>
  </div>}
  {tab==="Overview"&&(timeline.live===0?<p className={shared.empty}>No active tasks to summarise{project?" for this project":""}.</p>:<Dashboard label="Schedule summary">
   <Card plain title="Schedule" subtitle={"As of "+today+" · "+(project?projectName(project):"all projects")+" · closed and cancelled tasks excluded"}>
    <KpiRow label="Schedule figures">
     <Kpi label="Completed against due" value={timeline.done+" of "+timeline.due} delta={<PlanDelta plan={timeline.due||null} actual={timeline.done} basis="completion" suffix=" done"/>} note="Tasks due by today that are finished"/>
     <Kpi label="Schedule" value={timeline.compare.variance===null?"Nothing due":timeline.compare.variance===0?"On track":Math.abs(timeline.compare.variance)+(timeline.compare.variance<0?" behind":" ahead")} tone={timeline.compare.variance!==null&&timeline.compare.variance<0?"bad":undefined} note="Tasks completed minus tasks due"/>
     <Kpi label="Overdue" value={count(timeline.late)} tone={timeline.late>0?"bad":undefined} note="Past their target date"/>
     <Kpi label="Blocked or on hold" value={count(timeline.mix.Blocked+timeline.mix["On hold"])} note={timeline.mix.Blocked+" blocked · "+timeline.mix["On hold"]+" on hold"}/>
     <Kpi label="Average progress" value={stats.progress===null?"—":stats.progress+"%"} note={timeline.live+" active tasks"}/>
    </KpiRow>
   </Card>
   {timeline.projects.length>0&&<>
   {(()=>{const m=alignMonths(timeline.byMonth);const tasks=(n:number)=>n+(n===1?" task":" tasks");return m.periods.length>1?<Card title="Tasks by month" subtitle="Tasks finishing each month against those already completed">
    <LineChart whole name="Tasks by month" labels={m.periods.map(p=>monthName(p))} fullLabels={m.periods.map(p=>monthName(p,true))} format={tasks} series={[{key:"done",label:"Completed",tone:"main",values:m.values[1]},{key:"due",label:"Finishing that month",tone:"alt",values:m.values[0]}]}/>
   </Card>:null;})()}
   <Pair>
    <Card title="Progress by project" subtitle="Each bar is a project's average task progress (0–100%)">
     <Headline value={stats.progress===null?"—":stats.progress+"%"} sub={"Across "+timeline.live+" active tasks"} compare={<><Delta tone={timeline.late>0?"bad":"good"}>{timeline.late} overdue</Delta></>}/>
     <ColumnChart name="Average progress by project" max={100} columns={timeline.projects.map(x=>({key:x.key,label:x.label,value:x.avg,display:x.avg+"%",highlight:x.key===worstProject}))} average={stats.progress===null?undefined:{value:stats.progress,label:"Avg "+stats.progress+"%"}} highlightLabel="Furthest behind" averageLabel="Average across projects"/>
    </Card>
    <Card title="Due against done" subtitle="Tasks due by today against tasks finished, per project">
     <TintList items={timeline.projects.map(x=>({key:x.key,tint:x.plan!==null&&x.actual<x.plan?"pink" as const:"mint" as const,title:x.label,meta:(x.plan??0)+" due · "+x.actual+" done · "+x.tasks+(x.tasks===1?" task":" tasks"),badge:scheduleChip(x.plan,x.actual)}))} legend={[{tint:"mint",label:"On schedule"},{tint:"pink",label:"Behind schedule"}]}/>
    </Card>
   </Pair>
   </>}
  </Dashboard>)}
  {tab==="Overview"?null:tab!=="Progress Reports"&&tab!=="Report History"?<>
   <div className={styles.panel+(expanded?" "+styles.expanded:"")} aria-label={expanded?"Expanded project workspace":"Project workspace"}>
    <div className={styles.toolbar}>
     <Toolbar search={{value:query,onChange:setQuery,placeholder:"Search tasks…"}} filters={[
      {key:"project",label:"Project",value:project,onChange:setProject,options:[{value:"",label:"All projects"},...data.projects.map(p=>({value:p.id,label:p.name}))]},
      {key:"assignee",label:"Assigned person",value:assignee,onChange:setAssignee,options:[{value:"",label:"All assignees"},...employees.map(e=>({value:e.id,label:e.name}))]},
      {key:"status",label:"Status",value:filter,onChange:setFilter,options:[{value:"",label:"All statuses"},...["Completed","On-going","Pending","Blocked","On hold","Closed","Cancelled","Overdue"].map(s=>({value:s,label:s}))]}
     ]} actions={<>
      {(assignee||filter)&&<button className={toolbar.subtle} onClick={()=>{setAssignee("");setFilter("");}}>Clear filters</button>}
      {project&&<button className={toolbar.subtle} onClick={()=>editProject(data.projects.find(p=>p.id===project))}>Edit project</button>}
      <button className={toolbar.sortTrigger} onClick={exportTasks}><Download size={15} aria-hidden="true"/>CSV</button>
      {expanded&&<button className={toolbar.sortTrigger} onClick={()=>edit()} disabled={!!error||!data.projects.length}><Plus size={15} aria-hidden="true"/>Task</button>}
      {tab==="Gantt Chart"&&<button className={toolbar.sortTrigger} ref={expandRef} onClick={()=>setExpanded(v=>!v)} aria-label={expanded?"Exit expanded Gantt":"Expand Gantt"} aria-pressed={expanded}>{expanded?<Minimize2 size={15}/>:<Maximize2 size={15}/>}{expanded?"Exit expanded":"Expand"}</button>}
     </>}/>
    </div>
    {tab==="Gantt Chart"?<GanttWorkspace tasks={visible} all={data.tasks} projects={data.projects} owner={owner} today={today} onEdit={edit} onSchedule={requestSchedule} disabled={!!error}/>:<div className={styles.scroll}><table className={styles.table}><thead><tr><th>Task</th><th>Assigned person</th><th>Start</th><th>Target</th><th>Progress</th><th>Status</th><th>Dependencies</th><th>Category</th><th>Priority</th></tr></thead>
    <tbody>{visible.map(t=>{
     const s=status(t,data.tasks),late=overdue(t,today),clash=conflicts(t,data.tasks);
     return <tr key={t.id}><td><button className={styles.task} onClick={()=>edit(t)}>{t.title}{t.milestone?" ◆":""}</button><small>{t.code} · {projectName(t.projectId)}</small></td><td>{owner(t.assigneeId)}</td><td>{t.start}</td><td>{t.end}</td><td><div className={styles.rowProgress}><span className={styles.track}><i style={{width:t.progress+"%"}}/></span>{t.progress}%</div></td><td><span className="status-pill" data-tone={tones[s]??"gray"}>{s}</span>{late&&<small className={styles.late}>{dayDiff(today,t.end)}d overdue</small>}{clash.length>0&&<small className={styles.late}>Schedule conflict</small>}</td><td title={t.dependencies.map(id=>data.tasks.find(p=>p.id===id)?.title||id).join(", ")}>{t.dependencies.map(id=>data.tasks.find(p=>p.id===id)?.code||id).join(", ")||"—"}</td><td>{t.category}</td><td>{t.priority}</td></tr>;
    })}</tbody></table>{!visible.length&&<p className={shared.empty}>No matching tasks. Adjust filters or add an assignment.</p>}</div>}
   </div>
   <p className={styles.foot}>Overall progress is the equal-weight mean of active and on-hold tasks in the selected project scope. Status filters affect rows, not the toolbar. Overdue can overlap other statuses.</p>
  </>:<ReportWorkspace key={reportRequest} data={data} employees={reportEmployees} departments={departments} initialProject={project} initialEmployee={assignee} error={error} initialReport={initialReport} initialMessage={initialMessage} mode={tab==="Report History"?"history":"generate"} onNavigate={next=>setTab(next==="history"?"Report History":"Progress Reports")}/> }
  {schedule&&<Modal title="Confirm schedule change" size="md" onClose={()=>setSchedule(null)}>
   <div className={styles.scheduleConfirm}><strong>{schedule.task.title}</strong>
    <div className={styles.scheduleCompare}><div><span>Current dates</span><strong>{schedule.task.start} – {schedule.task.end}</strong></div><div><span>Proposed dates</span><strong>{schedule.dates.start} – {schedule.dates.end}</strong></div></div>
    {scheduleWarnings({...schedule.task,...schedule.dates},data.tasks).length>0&&<div className={styles.scheduleWarning}><strong>Dependency conflicts</strong><ul>{scheduleWarnings({...schedule.task,...schedule.dates},data.tasks).map(w=><li key={w}>{w}</li>)}</ul><p>Confirm only if this overlap is intentional.</p></div>}
    <p>Only this task will be rescheduled. Its progress and dependencies remain unchanged.</p>
    {scheduleError&&<p role="alert" className={shared.msgError}>{scheduleError}</p>}
    <div className={styles.actions}><button className={toolbar.secondary} onClick={()=>setSchedule(null)}>Cancel</button><button className={toolbar.primary} onClick={confirmSchedule}>Confirm change</button></div>
   </div>
  </Modal>}
  {draft&&<Modal title={data.tasks.some(t=>t.id===draft.id)?"Edit task":"Add task"} size="lg" onClose={()=>setDraft(null)}><form className={styles.form} onSubmit={submitTask} noValidate>
   {data.tasks.some(t=>t.id===draft.id)&&<p className={styles.full+" "+styles.detailSummary}>Saved status: {status(data.tasks.find(t=>t.id===draft.id)!,data.tasks)}{overdue(data.tasks.find(t=>t.id===draft.id)!,today)?" · Overdue":""}{conflicts(data.tasks.find(t=>t.id===draft.id)!,data.tasks).length?" · Schedule conflict":""}</p>}
   <label className={styles.full}>Task name *<input required value={draft.title} onChange={e=>patch({title:e.target.value})}/></label>
   <label>Project *<Select required value={draft.projectId} onChange={e=>patch({projectId:e.target.value,dependencies:[]})}>{data.projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</Select></label>
   <label>Assigned person<Select value={draft.assigneeId} onChange={e=>patch({assigneeId:e.target.value})}><option value="">Unassigned</option>{draft.assigneeId&&!employees.some(e=>e.id===draft.assigneeId)&&<option value={draft.assigneeId}>Unknown employee</option>}{employees.map(e=><option key={e.id} value={e.id} disabled={e.status!=="active"&&e.id!==draft.assigneeId}>{e.name}{e.status!=="active"?" ("+e.status+")":""}</option>)}</Select></label>
   <label>Department<Select value={draft.departmentId} onChange={e=>patch({departmentId:e.target.value})}><option value="">Unassigned</option>{draft.departmentId&&!departments.some(d=>d.id===draft.departmentId)&&<option value={draft.departmentId}>Unknown department</option>}{departments.map(d=><option key={d.id} value={d.id} disabled={!d.active&&d.id!==draft.departmentId}>{d.name}</option>)}</Select></label>
   <label>Category<Select value={draft.category} onChange={e=>patch({category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</Select></label>
   <label>Start date *<DateInput required data-range="start" value={draft.start} onChange={e=>patch({start:e.target.value,...(draft.milestone?{end:e.target.value}:{})})}/></label>
   <label>Target completion *<DateInput required readOnly={!!draft.milestone} min={draft.start} data-range="end" value={draft.end} onChange={e=>patch({end:e.target.value})}/></label>
   <label className={styles.check+" "+styles.full}><input type="checkbox" checked={!!draft.milestone} onChange={e=>patch({milestone:e.target.checked,...(e.target.checked?{end:draft.start}:{})})}/> Milestone (single-date deliverable)</label>
   <label>Progress % *<input type="number" required min={0} max={100} step={1} value={Number.isNaN(draft.progress)?"":draft.progress} onChange={e=>patch({progress:e.target.valueAsNumber})}/></label>
   <label>Priority<Select value={draft.priority} onChange={e=>patch({priority:e.target.value as Task["priority"]})}>{["Low","Medium","High"].map(p=><option key={p}>{p}</option>)}</Select></label>
   <label>Workflow<Select value={draft.workflow} onChange={e=>patch({workflow:e.target.value as Workflow})}><option value="active">Active (automatic status)</option><option value="on_hold">On hold</option><option value="closed">Closed</option><option value="cancelled">Cancelled</option></Select></label>
   <label>Blocker reason<textarea rows={2} value={draft.blocker} onChange={e=>patch({blocker:e.target.value})}/></label>
   <fieldset className={styles.full}><legend>Prerequisite tasks</legend>{data.tasks.filter(t=>t.id!==draft.id&&t.projectId===draft.projectId).map(t=><label className={styles.check} key={t.id}><input type="checkbox" checked={draft.dependencies.includes(t.id)} onChange={e=>patch({dependencies:e.target.checked?[...draft.dependencies,t.id]:draft.dependencies.filter(id=>id!==t.id)})}/>{t.code} · {t.title}</label>)}</fieldset>
   <label className={styles.full}>Notes<textarea rows={3} value={draft.notes} onChange={e=>patch({notes:e.target.value})}/></label>
   {scheduleWarnings(draft,data.tasks).length>0&&<div className={styles.full+" "+styles.scheduleWarning}><strong>Potential schedule conflicts</strong><ul>{scheduleWarnings(draft,data.tasks).map(w=><li key={w}>{w}</li>)}</ul><p>Review these dates before saving. Related tasks will not be moved automatically.</p></div>}
   {message&&<p className={shared.msgError+" "+styles.full} role="alert">{message}</p>}<div className={styles.actions+" "+styles.full}><button type="button" className={toolbar.secondary} onClick={()=>setDraft(null)}>Cancel</button><button type="submit" className={toolbar.primary}>Save task</button></div>
  </form></Modal>}
  {projectDraft&&<Modal title={data.projects.some(p=>p.id===projectDraft.id)?"Edit project":"New project"} onClose={()=>setProjectDraft(null)}><form className={styles.form} onSubmit={submitProject} noValidate><label className={styles.full}>Project name *<input required value={projectDraft.name} onChange={e=>setProjectDraft({...projectDraft,name:e.target.value})}/></label><label className={styles.full}>Description<textarea value={projectDraft.description} onChange={e=>setProjectDraft({...projectDraft,description:e.target.value})}/></label>{message&&<p role="alert" className={shared.msgError+" "+styles.full}>{message}</p>}<div className={styles.actions+" "+styles.full}><button type="button" className={toolbar.secondary} onClick={()=>setProjectDraft(null)}>Cancel</button><button type="submit" className={toolbar.primary}>Save project</button></div></form></Modal>}
 </div>;
}
