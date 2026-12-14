"use client";
import {useEffect,useRef,useState,type CSSProperties,type PointerEvent} from "react";
import {ChevronLeft,ChevronRight,AlertCircle,GripVertical} from "lucide-react";
import {addDays,dayDiff,status,overdue,conflicts,type Task,type Project} from "@/lib/project-management/model";
import {periodStart,periodDays,movePeriod,zoomWidth,monthLabel,dateLabel,isMonday,splitWidth,barGeometry,type Zoom} from "@/lib/project-management/timeline";
import styles from "./page.module.css";
type Props={tasks:Task[];all:Task[];projects:Project[];owner:(id:string)=>string;today:string;onEdit:(task:Task)=>void};
const zooms:Zoom[]=["Day","Week","Month"];
export function GanttWorkspace({tasks,all,projects,owner,today,onEdit}:Props){
 const [zoom,setZoom]=useState<Zoom>("Week");
 const [first,setFirst]=useState(()=>periodStart(today,"Week"));
 const [split,setSplit]=useState(35),[viewport,setViewport]=useState(1000);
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
 const groups=projects.map(p=>({project:p,tasks:tasks.filter(t=>t.projectId===p.id)})).filter(g=>g.tasks.length);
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
   <div className={styles.zoomControls}><div className={styles.zoomSwitch} aria-label="Timeline zoom">{zooms.map(z=><button key={z} aria-pressed={zoom===z} onClick={()=>changeZoom(z)}>{z}</button>)}</div><button className={styles.resetSplit} onClick={()=>setSplit(35)} title="Reset task panel to its default width">Reset width</button></div>
  </div>
  <div ref={scroller} className={styles.ganttScroll} tabIndex={0} aria-label="Scrollable Gantt timeline; task information stays visible">
   <div className={styles.ganttCanvas} style={gridStyle}>
    <div className={styles.ganttHead}>
     <div className={styles.ganttFrozen+" "+styles.frozenHead} data-compact={compact}>
      <div className={styles.taskColumns}><span>Task</span><span>Assigned person</span><span>Progress</span></div>
      <div className={styles.splitHandle} role="separator" tabIndex={0} aria-orientation="vertical" aria-label="Resize task panel" aria-valuemin={Math.round(splitWidth(viewport,0)/viewport*100)} aria-valuemax={Math.round(splitWidth(viewport,100)/viewport*100)} aria-valuenow={percent} aria-valuetext={percent+" percent task panel"} title="Drag to resize task panel; arrow keys also work" onPointerDown={resizeStart} onPointerMove={resizeMove} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}} onKeyDown={e=>{if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;e.preventDefault();const next=e.key==="Home"?0:e.key==="End"?100:percent+(e.key==="ArrowRight"?2:-2);setSplit(Math.round(splitWidth(viewport,next)/viewport*100));}}><GripVertical size={15}/></div>
     </div>
     <div className={styles.ganttDates}>
      <div className={styles.monthBand}>{monthStarts.map(({date,i},idx)=><span key={date} style={{left:i*unit,width:((monthStarts[idx+1]?.i??days)-i)*unit}}>{monthLabel(date)}</span>)}</div>
      <div className={styles.tickBand}>{ticks.map(({date,i},idx)=><span key={date} style={{left:i*unit,width:((ticks[idx+1]?.i??days)-i)*unit}}>{zoom==="Day"?date.slice(-2):zoom==="Week"?dateLabel(date):date.slice(-2)}</span>)}{todayOffset>=0&&todayOffset<days&&<i className={styles.headerToday} style={{left:todayOffset*unit}}/>}</div>
     </div>
    </div>
    {groups.map(g=><div key={g.project.id} className={styles.ganttGroup}>
     <div className={styles.ganttGroupRow}><div className={styles.ganttFrozen+" "+styles.groupTitle}><strong title={g.project.name}>{g.project.name}</strong><span>{g.tasks.length} {g.tasks.length===1?"task":"tasks"}</span></div><div className={styles.groupTrack}/></div>
     {g.tasks.map(t=>{
      const s=status(t,all),late=overdue(t,today),clash=conflicts(t,all),b=barGeometry(t.start,t.end,t.progress,first,days);
      const details=[t.title,owner(t.assigneeId),t.start+" to "+t.end,s,t.progress+"%",late?"Overdue":"",clash.length?"Schedule conflict":"",t.dependencies.length?"Prerequisites: "+t.dependencies.map(id=>all.find(p=>p.id===id)?.code||id).join(", "):""].filter(Boolean).join(" · ");
      return <div className={styles.ganttRow} key={t.id}>
       <div className={styles.ganttFrozen+" "+styles.frozenTask} data-compact={compact}>
        <div className={styles.taskColumns}>
         <div className={styles.taskName}><button className={styles.ganttTask} onClick={()=>onEdit(t)} title={details}>{t.title}</button><span className={styles.taskMeta}><span className={styles.statusDot} data-status={s}/>{t.code}{late&&<span className={styles.rowWarning} title="Overdue"><AlertCircle size={12}/> Late</span>}{clash.length>0&&<span className={styles.rowWarning} title="Schedule conflict">Conflict</span>}</span></div>
         <span className={styles.ganttOwner} title={owner(t.assigneeId)}>{owner(t.assigneeId)}</span>
         <span className={styles.ganttPercent}>{t.progress}%</span>
        </div>
       </div>
       <div className={styles.ganttTrack} data-zoom={zoom} style={{backgroundPosition:zoom==="Day"?undefined:((dates.findIndex(isMonday)+7)%7)*unit+"px 0"}}>
        {todayOffset>=0&&todayOffset<days&&<span className={styles.todayLine} style={{left:todayOffset*unit}}/>}
        {b.width>0&&<button className={styles.ganttBar} data-status={s} onClick={()=>onEdit(t)} title={details} aria-label={details} style={{left:b.left*unit+1,width:Math.max(3,b.width*unit-2)}}><i style={{width:(b.filled/b.width*100)+"%"}}/>{b.width*unit>=48&&<span>{t.progress}%</span>}</button>}
       </div>
      </div>;
     })}
    </div>)}
    {!tasks.length&&<div className={styles.ganttRow}><div className={styles.ganttFrozen+" "+styles.groupTitle}>No matching tasks</div><div className={styles.ganttTrack}/></div>}
   </div>
  </div>
  <div className={styles.ganttFooter}><span>Drag the divider to resize · Scroll the timeline · Click a task or bar to view details</span><div className={styles.legend}>{["Completed","On-going","Blocked","Pending","On hold","Closed","Cancelled"].map(s=><span key={s}><i className={styles.statusDot} data-status={s}/>{s}</span>)}</div></div>
 </div>;
}
