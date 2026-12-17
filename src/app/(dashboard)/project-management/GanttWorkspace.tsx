"use client";
import {useEffect,useId,useRef,useState,type CSSProperties,type PointerEvent} from "react";
import {ChevronLeft,ChevronRight,AlertCircle,GripVertical,ChevronDown,Flag,Trash2} from "lucide-react";
import {addDays,dayDiff,status,overdue,conflicts,completed,canReschedule,shiftSchedule,type Task,type Project,type ScheduleMode,type ScheduleDates} from "@/lib/project-management/model";
import {periodStart,periodDays,movePeriod,zoomWidth,monthLabel,dateLabel,isMonday,splitWidth,barGeometry,type Zoom} from "@/lib/project-management/timeline";
import styles from "./page.module.css";
type Props={tasks:Task[];all:Task[];projects:Project[];owner:(id:string)=>string;today:string;onEdit:(task:Task)=>void;onDeleteTask:(task:Task)=>void;onDeleteProject:(project:Project)=>void;showEmptyProjects:boolean;onSchedule:(task:Task,dates:ScheduleDates)=>void;disabled:boolean};
const zooms:Zoom[]=["Day","Week","Month"];
export function GanttWorkspace({tasks,all,projects,owner,today,onEdit,onDeleteTask,onDeleteProject,showEmptyProjects,onSchedule,disabled}:Props){
 const [zoom,setZoom]=useState<Zoom>("Week");
 const [first,setFirst]=useState(()=>periodStart(today,"Week"));
 const [split,setSplit]=useState(35),[viewport,setViewport]=useState(1000);
 const [collapsed,setCollapsed]=useState<string[]>([]),[showDependencies,setShowDependencies]=useState(true);
 const [preview,setPreview]=useState<{id:string;dates:ScheduleDates}|null>(null);
 const taskDrag=useRef<{task:Task;mode:ScheduleMode;x:number;unit:number}|null>(null);
 const suppressClick=useRef(false);
 const arrowId=useId().replace(/:/g,"");
 const scroller=useRef<HTMLDivElement>(null);
 const drag=useRef<{x:number;width:number;viewport:number}|null>(null);
 useEffect(()=>{const el=scroller.current;if(!el)return;const update=()=>setViewport(Math.max(1,el.clientWidth));update();const observer=new ResizeObserver(update);observer.observe(el);return()=>observer.disconnect();},[]);
 const days=periodDays(first,zoom),dates=Array.from({length:days},(_,i)=>addDays(first,i));
 const leftWidth=splitWidth(viewport,split),timelineWidth=Math.max(viewport-leftWidth,days*zoomWidth(zoom));
 const unit=timelineWidth/days, compact=leftWidth<280;
 const todayOffset=dayDiff(today,first);
 const monthStarts=dates.map((date,i)=>({date,i})).filter(({date,i})=>i===0||date.endsWith("-01"));
 const ticks=dates.map((date,i)=>({date,i})).filter(({date,i})=>zoom==="Day"||i===0||isMonday(date));
 const gridStyle={"--gantt-left":leftWidth+"px","--gantt-right":timelineWidth+"px","--day-width":unit+"px","--tick-width":(zoom==="Day"?unit:unit*7)+"px"} as CSSProperties;
 const groups=projects.map(p=>({project:p,tasks:tasks.filter(t=>t.projectId===p.id)})).filter(g=>g.tasks.length||showEmptyProjects&&!all.some(t=>t.projectId===g.project.id));
 const plotted=new Map<string,{task:Task;y:number;x1:number;x2:number;startVisible:boolean;endVisible:boolean}>();
 let bodyHeight=0;
 for(const group of groups){
  bodyHeight+=30;
  if(collapsed.includes(group.project.id))continue;
  for(const task of group.tasks){
   const d=preview?.id===task.id?preview.dates:task;
   const b=barGeometry(d.start,d.end,task.progress,first,days);
   if(b.width>0){
    const diamond=task.milestone?Math.min(7,unit/2):0;
    plotted.set(task.id,{task,y:bodyHeight+27,x1:task.milestone?b.left*unit+unit/2-diamond:b.left*unit+1,x2:task.milestone?b.left*unit+unit/2+diamond:(b.left+b.width)*unit-1,startVisible:d.start>=first,endVisible:d.end<=addDays(first,days-1)});
   }
   bodyHeight+=54;
  }
 }
 const edges=Array.from(plotted.values()).flatMap(target=>target.task.dependencies.flatMap(id=>{
  const source=plotted.get(id);
  if(!source||!source.endVisible||!target.startVisible)return [];
  const x1=source.x2,x2=target.x1,y1=source.y,y2=target.y;
  const routeX=Math.min(timelineWidth-2,Math.max(2,x1+12));
  const approach=Math.max(2,x2-9),bend=y2>y1?y2-20:y2+20;
  const path=x2>x1+20?"M "+x1+" "+y1+" H "+routeX+" V "+y2+" H "+x2:"M "+x1+" "+y1+" H "+routeX+" V "+bend+" H "+approach+" V "+y2+" H "+x2;
  const start=preview?.id===target.task.id?preview.dates.start:target.task.start;
  const end=preview?.id===source.task.id?preview.dates.end:source.task.end;
  return [{id:id+"-"+target.task.id,path,warning:!completed(source.task)&&start<=end,title:source.task.code+" → "+target.task.code}];
 }));
 function beginSchedule(e:PointerEvent<HTMLButtonElement>,task:Task,mode:ScheduleMode){
  suppressClick.current=false;
  if(disabled||!canReschedule(task)||e.button!==0)return;
  e.stopPropagation();e.currentTarget.setPointerCapture(e.pointerId);
  taskDrag.current={task,mode,x:e.clientX,unit};
 }
 function moveSchedule(e:PointerEvent<HTMLButtonElement>){
  const d=taskDrag.current;if(!d)return;
  if(Math.abs(e.clientX-d.x)>=4){suppressClick.current=true;setPreview({id:d.task.id,dates:shiftSchedule(d.task,d.mode,Math.round((e.clientX-d.x)/d.unit))});}
 }
 function endSchedule(e:PointerEvent<HTMLButtonElement>){
  const d=taskDrag.current;if(!d)return;
  const moved=suppressClick.current||Math.abs(e.clientX-d.x)>=4;
  taskDrag.current=null;setPreview(null);
  if(moved){suppressClick.current=true;const dates=shiftSchedule(d.task,d.mode,Math.round((e.clientX-d.x)/d.unit));if(dates.start!==d.task.start||dates.end!==d.task.end)onSchedule(d.task,dates);}
 }
 function cancelSchedule(){taskDrag.current=null;setPreview(null);}
 function clickTask(task:Task,keyboard:boolean){if(suppressClick.current&&!keyboard){suppressClick.current=false;return;}suppressClick.current=false;onEdit(task); }
 function changePeriod(next:string){setFirst(next);if(scroller.current)scroller.current.scrollLeft=0;}
 function changeZoom(next:Zoom){setZoom(next);changePeriod(periodStart(first===periodStart(today,zoom)?today:first,next));}
 function resizeStart(e:PointerEvent<HTMLDivElement>){if(e.button!==0)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,width:leftWidth,viewport};}
 function resizeMove(e:PointerEvent<HTMLDivElement>){if(!drag.current)return;const d=drag.current;setSplit(Math.round(splitWidth(d.viewport,(d.width+e.clientX-d.x)/d.viewport*100)/d.viewport*100));}
 const percent=Math.round(leftWidth/viewport*100);
 return <div className={styles.gantt}>
  <div className={styles.ganttControls}>
   <div className={styles.periodControls}>
    <button aria-label="Previous period" title="Previous period" onClick={()=>changePeriod(movePeriod(first,zoom,-1))}><ChevronLeft size={16}/></button>
    <button onClick={()=>changePeriod(periodStart(today,zoom))}>Today</button>
    <button aria-label="Next period" title="Next period" onClick={()=>changePeriod(movePeriod(first,zoom,1))}><ChevronRight size={16}/></button>
    <strong className={styles.periodLabel}>{dateLabel(first)} – {dateLabel(addDays(first,days-1))}, {addDays(first,days-1).slice(0,4)}</strong>
   </div>
   <div className={styles.zoomControls}><button aria-pressed={showDependencies} onClick={()=>setShowDependencies(v=>!v)} title="Show or hide dependency arrows">Dependencies</button><div className={styles.zoomSwitch} aria-label="Timeline zoom">{zooms.map(z=><button key={z} aria-pressed={zoom===z} onClick={()=>changeZoom(z)}>{z}</button>)}</div><button className={styles.resetSplit} onClick={()=>setSplit(35)} title="Reset task panel to its default width">Reset width</button></div>
  </div>
  <div ref={scroller} className={styles.ganttScroll} tabIndex={0} aria-label="Scrollable Gantt timeline; task information stays visible">
   <div className={styles.ganttCanvas+" "+styles.advancedCanvas} style={gridStyle}>
    <div className={styles.ganttHead}>
     <div className={styles.ganttFrozen+" "+styles.frozenHead} data-compact={compact}>
      <div className={styles.taskColumns}><span>Task</span><span>Assignee</span><span>Progress</span></div>
      <div className={styles.splitHandle} role="separator" tabIndex={0} aria-orientation="vertical" aria-label="Resize task panel" aria-valuemin={Math.round(splitWidth(viewport,0)/viewport*100)} aria-valuemax={Math.round(splitWidth(viewport,100)/viewport*100)} aria-valuenow={percent} aria-valuetext={percent+" percent task panel"} title="Drag to resize task panel; arrow keys also work" onPointerDown={resizeStart} onPointerMove={resizeMove} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}} onKeyDown={e=>{if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;e.preventDefault();const next=e.key==="Home"?0:e.key==="End"?100:percent+(e.key==="ArrowRight"?2:-2);setSplit(Math.round(splitWidth(viewport,next)/viewport*100));}}><GripVertical size={15}/></div>
     </div>
     <div className={styles.ganttDates}>
      <div className={styles.monthBand}>{monthStarts.map(({date,i},idx)=><span key={date} style={{left:i*unit,width:((monthStarts[idx+1]?.i??days)-i)*unit}}>{monthLabel(date)}</span>)}</div>
      <div className={styles.tickBand}>{ticks.map(({date,i},idx)=><span key={date} style={{left:i*unit,width:((ticks[idx+1]?.i??days)-i)*unit}}>{zoom==="Day"?date.slice(-2):zoom==="Week"?dateLabel(date):date.slice(-2)}</span>)}{todayOffset>=0&&todayOffset<days&&<i className={styles.headerToday} style={{left:todayOffset*unit}}/>}</div>
     </div>
    </div>
    {showDependencies&&edges.length>0&&<svg className={styles.dependencyOverlay} width={timelineWidth} height={bodyHeight} viewBox={"0 0 "+timelineWidth+" "+bodyHeight} aria-hidden="true"><defs><marker id={arrowId+"normal"} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L6 3 L0 6 Z" fill="#8c98a8"/></marker><marker id={arrowId+"warning"} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L6 3 L0 6 Z" fill="#c35d33"/></marker></defs>{edges.map(edge=><path key={edge.id} d={edge.path} fill="none" stroke={edge.warning?"#c35d33":"#8c98a8"} strokeWidth={1.4} strokeDasharray={edge.warning?"4 2":undefined} markerEnd={"url(#"+arrowId+(edge.warning?"warning":"normal")+")"}/>)}</svg>}
    {groups.map(g=><div key={g.project.id} className={styles.ganttGroup}>
     <div className={styles.ganttGroupRow}><div className={styles.ganttFrozen+" "+styles.groupTitle}><button className={styles.groupToggle} aria-expanded={!collapsed.includes(g.project.id)} onClick={()=>setCollapsed(old=>old.includes(g.project.id)?old.filter(id=>id!==g.project.id):[...old,g.project.id])} title={g.project.name}>{collapsed.includes(g.project.id)?<ChevronRight size={13}/>:<ChevronDown size={13}/>}<strong>{g.project.name}</strong></button><span>{g.tasks.length} {g.tasks.length===1?"task":"tasks"}</span><button type="button" className={styles.ganttDelete} disabled={disabled} title="Delete project" aria-label={"Delete project "+g.project.name} onClick={()=>onDeleteProject(g.project)}><Trash2 size={14} aria-hidden="true"/></button></div><div className={styles.groupTrack}/></div>
     {!collapsed.includes(g.project.id)&&g.tasks.map(t=>{
      const d=preview?.id===t.id?preview.dates:t;const s=status(t,all),late=overdue(t,today),clash=conflicts(t,all),b=barGeometry(t.start,t.end,t.progress,first,days),ghost=preview?.id===t.id?barGeometry(d.start,d.end,t.progress,first,days):null,editable=!disabled&&canReschedule(t);
      const details=[t.title,owner(t.assigneeId),d.start+" to "+d.end,t.milestone?"Milestone":"",s,t.progress+"%",late?"Overdue":"",clash.length?"Schedule conflict":"",t.dependencies.length?"Prerequisites: "+t.dependencies.map(id=>all.find(p=>p.id===id)?.code||id).join(", "):""].filter(Boolean).join(" · ");
      return <div className={styles.ganttRow} key={t.id}>
       <div className={styles.ganttFrozen+" "+styles.frozenTask} data-compact={compact}>
        <div className={styles.taskColumns}>
         <div className={styles.taskName}><button className={styles.ganttTask} onClick={()=>onEdit(t)} title={details}>{t.milestone&&<Flag size={11} className={styles.milestoneFlag}/>} {t.title}</button><span className={styles.taskMeta}><span className={styles.statusDot} data-status={s}/>{t.code}{late&&<span className={styles.rowWarning} title="Overdue"><AlertCircle size={12}/> Late</span>}{clash.length>0&&<span className={styles.rowWarning} title="Schedule conflict">Conflict</span>}</span></div>
         <span className={styles.ganttOwner} title={owner(t.assigneeId)}>{owner(t.assigneeId)}</span>
         <span className={styles.ganttPercent}>{t.progress}%</span>
        </div>
        <button type="button" className={styles.ganttDelete} disabled={disabled} title="Delete task" aria-label={"Delete task "+t.code+" "+t.title} onClick={()=>onDeleteTask(t)}><Trash2 size={14} aria-hidden="true"/></button>
       </div>
       <div className={styles.ganttTrack} data-zoom={zoom} style={{backgroundPosition:zoom==="Day"?undefined:((dates.findIndex(isMonday)+7)%7)*unit+"px 0"}}>
        {todayOffset>=0&&todayOffset<days&&<span className={styles.todayLine} style={{left:todayOffset*unit}}/>}
        {ghost&&ghost.width>0&&<div aria-hidden="true" className={styles.dragGhost} data-milestone={!!t.milestone} style={{left:t.milestone?(ghost.left+.5)*unit-Math.min(8,unit/2):ghost.left*unit+1,width:t.milestone?Math.min(16,unit):Math.max(3,ghost.width*unit-2)}}/>}
        {b.width>0&&<div className={styles.barWrapper} data-milestone={!!t.milestone} data-editable={editable} style={{left:t.milestone?(b.left+.5)*unit-Math.min(9,unit/2):b.left*unit+1,width:t.milestone?Math.min(18,unit):Math.max(3,b.width*unit-2)}}>
         <button className={styles.ganttBar+(t.milestone?" "+styles.milestoneBar:"")} data-status={s} data-dragging={preview?.id===t.id} title={details} aria-label={details} onPointerDown={e=>beginSchedule(e,t,"move")} onPointerMove={moveSchedule} onPointerUp={endSchedule} onPointerCancel={cancelSchedule} onLostPointerCapture={cancelSchedule} onClick={e=>clickTask(t,e.detail===0)}><i style={{width:(b.filled/b.width*100)+"%"}}/>{!t.milestone&&b.width*unit>=48&&<span>{t.progress}%</span>}</button>
         {editable&&!t.milestone&&b.width*unit>=24&&t.start>=first&&<button className={styles.resizeBar+" "+styles.resizeStart} aria-label={"Adjust start date for "+t.title} title="Drag to change start date" onPointerDown={e=>beginSchedule(e,t,"start")} onPointerMove={moveSchedule} onPointerUp={endSchedule} onPointerCancel={cancelSchedule} onLostPointerCapture={cancelSchedule} onClick={e=>clickTask(t,e.detail===0)}/>}
         {editable&&!t.milestone&&b.width*unit>=24&&t.end<=addDays(first,days-1)&&<button className={styles.resizeBar+" "+styles.resizeEnd} aria-label={"Adjust target date for "+t.title} title="Drag to change target date" onPointerDown={e=>beginSchedule(e,t,"end")} onPointerMove={moveSchedule} onPointerUp={endSchedule} onPointerCancel={cancelSchedule} onLostPointerCapture={cancelSchedule} onClick={e=>clickTask(t,e.detail===0)}/>}
        </div>}
       </div>
      </div>;
     })}
    </div>)}
    {!tasks.length&&<div className={styles.ganttRow}><div className={styles.ganttFrozen+" "+styles.groupTitle}>No matching tasks</div><div className={styles.ganttTrack}/></div>}
   </div>
  </div>
  <div className={styles.ganttFooter}><span>Drag bars to move · Drag bar edges to adjust dates · Click to edit · Trash icon to delete · Drag divider to resize</span><div className={styles.legend}><span>◆ Milestone</span>{["Completed","On-going","Blocked","Pending","On hold","Closed","Cancelled"].map(s=><span key={s}><i className={styles.statusDot} data-status={s}/>{s}</span>)}</div></div>
 </div>;
}
