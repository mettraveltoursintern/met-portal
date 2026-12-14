"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
import {FileText,Download,Printer,History,RefreshCw,Eye,Maximize2,Minimize2,Minus,Plus} from "lucide-react";
import {businessDate,type Workspace} from "@/lib/project-management/model";
import {buildReport,emptyFilters,executiveSummary,sections,reportBasis,type Report,type ReportFilters,type DirectoryEntry,type ReportGroup} from "@/lib/project-management/reports";
import {wordBytes,excelBytes,printHtml} from "@/lib/project-management/report-exports";
import {useReportHistory} from "@/lib/project-management/report-history";
import {recordActivity} from "@/lib/activity-log";
import styles from "./page.module.css";
type Props={data:Workspace;employees:DirectoryEntry[];departments:DirectoryEntry[];initialProject:string;initialEmployee:string;error:string;initialReport:Report|null;initialMessage:string};
function download(name:string,bytes:Uint8Array<ArrayBuffer>,mime:string){const url=URL.createObjectURL(new Blob([bytes],{type:mime}));const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function Group({title,rows}:{title:string;rows:ReportGroup[]}){return <section><h3>{title}</h3><div className={styles.reportScroll}><table className={styles.reportTable}><thead><tr><th>Name</th><th>Tasks</th><th>Completed</th><th>Overdue</th><th>Progress</th></tr></thead><tbody>{rows.map((g,i)=><tr key={i}><td>{g.name}</td><td>{g.total}</td><td>{g.done}</td><td>{g.overdue}</td><td>{g.progress===null?"N/A":g.progress+"%"}</td></tr>)}</tbody></table></div>{!rows.length&&<p>No records.</p>}</section>}
export function ReportWorkspace({data,employees,departments,initialProject,initialEmployee,error,initialReport,initialMessage}:Props){
 const [filters,setFilters]=useState<ReportFilters>(()=>initialReport?{...initialReport.filters}:({...emptyFilters,project:initialProject,employee:initialEmployee}));
 const [report,setReport]=useState<Report|null>(initialReport),[message,setMessage]=useState(initialMessage),[historyOpen,setHistoryOpen]=useState(false),[detail,setDetail]=useState(true);
 const {history,historyError,saveReport}=useReportHistory();
 const [expanded,setExpanded]=useState(false),[zoom,setZoom]=useState(100),[paperWidth,setPaperWidth]=useState(794);
 const canvasRef=useRef<HTMLDivElement>(null),dialogRef=useRef<HTMLDialogElement>(null),expandRef=useRef<HTMLButtonElement>(null),previewRef=useRef<HTMLElement>(null);
 const scrollPosition=useRef({top:0,left:0}),restoreFocus=useRef(false);
 const reportId=report?.id;
 function toggleExpanded(){
  const canvas=canvasRef.current;
  scrollPosition.current={top:canvas?.scrollTop??0,left:canvas?.scrollLeft??0};
  if(expanded)restoreFocus.current=true;
  setExpanded(v=>!v);
 }
 useEffect(()=>{
  if(!expanded){if(restoreFocus.current){restoreFocus.current=false;expandRef.current?.focus({preventScroll:true});}return;}
  const dialog=dialogRef.current;if(!dialog)return;
  if(!dialog.open)dialog.showModal();
  const previous=document.body.style.overflow;document.body.style.overflow="hidden";
  expandRef.current?.focus({preventScroll:true});
  return()=>{if(dialog.open)dialog.close();document.body.style.overflow=previous;};
 },[expanded]);
 useEffect(()=>{
  const el=canvasRef.current;if(!el)return;
  const measure=()=>{const s=getComputedStyle(el);setPaperWidth(Math.min(794,Math.max(240,el.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight))));};
  measure();const observer=new ResizeObserver(measure);observer.observe(el);
  el.scrollTop=scrollPosition.current.top;el.scrollLeft=scrollPosition.current.left;
  return()=>observer.disconnect();
 },[expanded,reportId]);
 function revealPreview(){scrollPosition.current={top:0,left:0};if(canvasRef.current){canvasRef.current.scrollTop=0;canvasRef.current.scrollLeft=0;}requestAnimationFrame(()=>previewRef.current?.scrollIntoView({block:"start",behavior:"auto"}));}
 const patch=(p:Partial<ReportFilters>)=>setFilters(f=>({...f,...p}));
 function generate(e?:FormEvent){e?.preventDefault();if(error)return;try{const r=buildReport(data,filters,employees,departments,crypto.randomUUID(),new Date());setReport(r);const problem=saveReport(r);setMessage(problem||"Report generated and saved in this browser.");revealPreview();}catch(e){setMessage(e instanceof Error?e.message:"Unable to generate report.");}}
 function exportFile(kind:"word"|"excel"){if(!report)return;try{const stem="MET-demo-progress-"+report.today+"-"+report.id.slice(0,8);if(kind==="word")download(stem+".docx",wordBytes(report),"application/vnd.openxmlformats-officedocument.wordprocessingml.document");else download(stem+".xlsx",excelBytes(report),"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");}catch{setMessage("Export could not be created.");}}
 function print(){if(!report)return;const win=window.open("","_blank");if(!win){setMessage("Allow pop-ups to open the print preview.");return;}win.opener=null;win.document.open();win.document.write(printHtml(report));win.document.close();win.focus();win.print();recordActivity({action:"Print requested",module:"Project report (demo)",recordId:report.id});}
 const saved=report&&history.some(x=>x.id===report.id);
 const stale=report&&(report.revision!==data.revision||report.today!==businessDate()||JSON.stringify(report.filters)!==JSON.stringify(filters));
 const viewer=report?<>
  <header className={styles.previewChrome}>
   <div className={styles.previewHeader}>
    <span className={styles.previewIcon}><Eye size={21} aria-hidden="true"/></span>
    <div className={styles.previewHeading}><h2 id="report-preview-title">Report Preview</h2><p>Review your generated report before exporting.</p></div>
    <button ref={expandRef} type="button" onClick={toggleExpanded} aria-label={expanded?"Exit full-screen report preview":"Expand report preview to full screen"}>{expanded?<Minimize2 size={16}/>:<Maximize2 size={16}/>} {expanded?"Exit full screen":"Full screen"}</button>
   </div>
   <div className={styles.previewToolbar}>
    <div className={styles.previewExports}><button onClick={print}><Printer size={15}/> Print / Save PDF</button><button onClick={()=>exportFile("word")}><Download size={15}/> Word (.docx)</button><button onClick={()=>exportFile("excel")}><Download size={15}/> Excel (.xlsx)</button>{!saved&&<button onClick={()=>setMessage(saveReport(report!)||"Report saved.")}>Save snapshot</button>}</div>
    <div className={styles.previewViewControls}><div className={styles.zoomSwitch} aria-label="Report detail level"><button aria-pressed={!detail} onClick={()=>setDetail(false)}>Executive</button><button aria-pressed={detail} onClick={()=>setDetail(true)}>Detailed</button></div><div className={styles.previewZoom} aria-label="Preview zoom"><button aria-label="Zoom out" title="Zoom out" disabled={zoom<=75} onClick={()=>setZoom(v=>Math.max(75,v-25))}><Minus size={15}/></button><button aria-label={"Reset zoom (currently "+zoom+" percent)"} title="Reset zoom" onClick={()=>setZoom(100)}>{zoom}%</button><button aria-label="Zoom in" title="Zoom in" disabled={zoom>=150} onClick={()=>setZoom(v=>Math.min(150,v+25))}><Plus size={15}/></button></div></div>
   </div>
   {stale&&<p className={styles.previewNotice}>This snapshot has a different scope, date or task revision. Generate a new report for the latest data.</p>}
   <p className={styles.previewNote}>On-screen preview · Exports include the full report, regardless of zoom or detail setting.</p>
   {message&&<p role="status" className={styles.previewFeedback}>{message}</p>}
  </header>
  <div ref={canvasRef} className={styles.previewCanvas} tabIndex={0} aria-label="Scrollable report document preview">
   <div className={styles.previewStage}>
    <article className={styles.reportDocument+" "+styles.previewPaper} style={{width:paperWidth,zoom:zoom/100}} aria-label="Project progress report document">
   <div className={styles.reportBrand}><div><span>MET TRAVELS AND TOURS · DEMO</span><h2>Project Progress Report</h2><p>{report.scope}</p><small>Generated {report.generated} · Manila date {report.today} · Revision {report.revision}</small></div></div>
   <div className={styles.reportMetrics}>{[["Total tasks",report.stats.total],["Completed",report.stats.done],["On-going",report.stats.ongoing],["Overdue",report.stats.overdue],["Mean progress",report.stats.progress===null?"N/A":report.stats.progress+"%"]].map(([l,v])=><div key={l}><span>{l}</span><strong>{v}</strong></div>)}</div>
   <section><h3>Executive summary</h3><p>{executiveSummary(report)}</p><p className={styles.foot}>{reportBasis}</p></section>
   <Group title="Project breakdown" rows={report.projects}/><Group title="Department breakdown" rows={report.departments}/><Group title="Employee breakdown" rows={report.employees}/>
   {sections(report).filter(s=>detail||["Accomplishments in reporting period","Delays","Recommended next steps","Upcoming deadlines (next 7 days)"].includes(s.title)).map(s=><section key={s.title}><h3>{s.title} <small>({s.rows.length})</small></h3>{s.rows.length?<div className={styles.reportItems}>{s.rows.map(x=><div key={x.id}><strong>{x.code} · {x.title}{x.milestone?" ◆":""}</strong><span>{x.project} · {x.owner} · {x.status} · {x.progress}%</span><span>Target {x.end}{x.completed?" · Completed "+x.completed:""}{x.daysLate?" · "+x.daysLate+" days overdue":""}</span>{s.title==="Delays"&&<p>Recorded blocker: {x.blocker||"Not recorded"}</p>}{x.conflict&&<p>Dependency conflict: {x.conflict}</p>}{s.title==="Recommended next steps"&&<p>{x.next}</p>}{s.title==="Blocked and on hold"&&<p>{[x.blocker,x.dependencies?"Prerequisites: "+x.dependencies:""].filter(Boolean).join(" · ")||"No reason recorded."}</p>}</div>)}</div>:<p className={styles.foot}>None in this scope.</p>}</section>)}
   <p className={styles.foot}>Demo snapshot · MET Executive OS</p>
    </article>
   </div>
  </div>
 </>:null;
 return <div className={styles.reportWorkspace}>
  <section className={styles.panel+" "+styles.reportSetup}><div className={styles.heading}><div><h2>Progress Reports</h2><p>Create and revisit management reports from the latest saved records.</p></div><button aria-expanded={historyOpen} onClick={()=>setHistoryOpen(v=>!v)}><History size={16}/> History ({history.length})</button></div>
   <form onSubmit={generate} className={styles.reportFilters}>
    <label>Project<select value={filters.project} onChange={e=>patch({project:e.target.value})}><option value="">All projects</option>{data.projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    <label>Department<select value={filters.department} onChange={e=>patch({department:e.target.value})}><option value="">All departments</option>{departments.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    <label>Assigned person<select value={filters.employee} onChange={e=>patch({employee:e.target.value})}><option value="">All employees</option>{employees.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    <label>Period start<input type="date" value={filters.from} onChange={e=>patch({from:e.target.value})}/></label>
    <label>Period end<input type="date" value={filters.to} min={filters.from||undefined} onChange={e=>patch({to:e.target.value})}/></label>
    <div className={styles.actions}><button type="button" onClick={()=>setFilters({...emptyFilters})}>Reset</button><button type="submit" className={styles.primary} disabled={!!error}><RefreshCw size={14}/> Generate report</button></div>
   </form><p className={styles.foot}>{reportBasis} Gantt status/search filters are not applied to reports.</p>
   {message&&<p role="status" className={styles.reportMessage}>{message}</p>}{historyError&&<p role="alert" className={styles.error}>{historyError}</p>}
  </section>
  {historyOpen&&<section className={styles.panel+" "+styles.reportSetup}><h3>Saved report history</h3><p className={styles.foot}>Snapshots are stored only in this browser. Up to 100 reports; export important copies.</p>{history.length?history.map(r=><button key={r.id} className={styles.historyRow} onClick={()=>{setReport(r);setFilters({...r.filters});setMessage("Viewing a saved snapshot; current tasks may have changed.");revealPreview();}}><FileText size={16}/><span><strong>{r.today} · {r.stats.total} tasks</strong><small>{r.scope} · {r.generated}</small></span><span>View</span></button>):<p>No saved reports yet.</p>}</section>}
  {report?<section ref={previewRef} className={styles.panel+" "+styles.previewShell} aria-labelledby={expanded?undefined:"report-preview-title"}>{expanded?<><div className={styles.previewPlaceholder}><Eye size={18}/> Report Preview is open in full screen.</div><dialog ref={dialogRef} className={styles.previewDialog} aria-labelledby="report-preview-title" onCancel={e=>{e.preventDefault();toggleExpanded();}}>{viewer}</dialog></>:viewer}</section>:<section className={styles.panel+" "+styles.reportEmpty}><FileText size={30}/><h3>No report selected</h3><p>Choose your filters and generate a progress report, or open a saved snapshot.</p></section>}
 </div>;
}
