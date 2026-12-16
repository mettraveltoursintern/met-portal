"use client";
import {useState,type FormEvent} from "react";
import {FileText,Plus,ChevronLeft,ChevronRight,Eye,Download,Pencil,Trash2,Printer} from "lucide-react";
import {Modal} from "@/components/ui/Modal";
import {SearchInput} from "@/components/ui/SearchInput";
import {reportName,reportTimestamp,filterHistory,emptyHistoryFilters,type HistoryFilters,type Report,type DirectoryEntry} from "@/lib/project-management/reports";
import {useReportHistory} from "@/lib/project-management/report-history";
import {exportSavedReport,type ExportKind} from "./report-client-exports";
import styles from "./page.module.css";
import { DateInput } from "@/components/ui/DateInput";
import {Select} from "@/components/ui/Select";
type Props={projects:DirectoryEntry[];departments:DirectoryEntry[];onView:(report:Report)=>void;onNew:()=>void};
const pageSize=10;
export function ReportHistoryPanel({projects,departments,onView,onNew}:Props){
 const {history,historyError,renameReport,deleteReport}=useReportHistory();
 const [filters,setFilters]=useState<HistoryFilters>({...emptyHistoryFilters}),[page,setPage]=useState(1),[message,setMessage]=useState("");
 const [action,setAction]=useState<{kind:"rename"|"delete"|"export";report:Report}|null>(null),[name,setName]=useState(""),[actionError,setActionError]=useState("");
 const invalid=!!(filters.from&&filters.to&&filters.from>filters.to);
 const filtered=invalid?[]:filterHistory(history,filters),pages=Math.max(1,Math.ceil(filtered.length/pageSize)),current=Math.min(page,pages),start=(current-1)*pageSize;
 const options=(list:DirectoryEntry[],key:"project"|"department",scopeIndex:number)=>{
  const result=new Map(list.map(x=>[x.id,x.name]));
  for(const r of history){const id=r.filters[key];if(id&&!result.has(id))result.set(id,r.scope.split(" · ")[scopeIndex]||id);}
  return Array.from(result,([id,name])=>({id,name})).sort((a,b)=>a.name.localeCompare(b.name));
 };
 function patch(p:Partial<HistoryFilters>){setFilters(old=>({...old,...p}));setPage(1);}
 function open(kind:"rename"|"delete"|"export",r:Report){setAction({kind,report:r});setName(reportName(r));setActionError("");}
 function apply(e:FormEvent){e.preventDefault();if(!action)return;const error=action.kind==="rename"?renameReport(action.report,name):deleteReport(action.report);if(error){setActionError(error);return;}setMessage(action.kind==="rename"?"Report renamed. Its original contents are unchanged.":"Saved report deleted from this browser.");setAction(null);}
 function exportFile(kind:ExportKind){if(!action)return;const issue=exportSavedReport(action.report,kind);if(issue)setActionError(issue);else setAction(null);}
 return <section className={styles.panel+" "+styles.historyPanel} aria-label="Report History">
  <div className={styles.heading}><div><h2>Report History</h2><p>Search, manage and access previously generated reports.</p></div><button className={styles.primary} onClick={onNew}><Plus size={15}/> New report</button></div>
  <div className={styles.historyFilters}>
   <label className={styles.historySearch}>Search reports<SearchInput placeholder="Name, scope or date…" value={filters.query} onChange={query=>patch({query})}/></label>
   <label>Project scope<Select value={filters.project} onChange={e=>patch({project:e.target.value})}><option value="">Any project scope</option><option value="__all__">All-project reports</option>{options(projects,"project",0).map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</Select></label>
   <label>Department scope<Select value={filters.department} onChange={e=>patch({department:e.target.value})}><option value="">Any department scope</option><option value="__all__">All-department reports</option>{options(departments,"department",1).map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</Select></label>
   <label>Generated from<DateInput data-range="start" value={filters.from} onChange={e=>patch({from:e.target.value})}/></label>
   <label>Generated to<DateInput min={filters.from||undefined} data-range="end" value={filters.to} onChange={e=>patch({to:e.target.value})}/></label>
   <label>Sort by<Select value={filters.sort} onChange={e=>patch({sort:e.target.value as HistoryFilters["sort"]})}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></Select></label>
   <button onClick={()=>{setFilters({...emptyHistoryFilters});setPage(1);}}>Reset</button>
  </div>
  <p className={styles.foot}>Filters match the original report scope and Manila generation date. Saved snapshots are local to this browser (up to 100).</p>
  {invalid&&<p role="alert" className={styles.error}>End date cannot be before start date.</p>}{historyError&&<p role="alert" className={styles.error}>{historyError}</p>}{message&&<p role="status" className={styles.reportMessage}>{message}</p>}
  <div className={styles.historyTableScroll}><table className={styles.historyTable}><thead><tr><th>Report</th><th>Generated (Manila)</th><th>Tasks</th><th>Progress</th><th>Actions</th></tr></thead><tbody>
   {filtered.slice(start,start+pageSize).map(r=><tr key={r.id}>
    <td><button className={styles.historyTitle} onClick={()=>onView(r)}><FileText size={17}/><span><strong>{reportName(r)}</strong><small>{r.scope}</small></span></button></td>
    <td>{reportTimestamp(r.generated)}</td><td>{r.stats.total}</td><td><strong className={styles.historyProgress}>{r.stats.progress===null?"N/A":r.stats.progress+"%"}</strong></td>
    <td><div className={styles.historyActions}><button onClick={()=>onView(r)} title="View saved report"><Eye size={15}/> View</button><button onClick={()=>open("export",r)} aria-label={"Export "+reportName(r)} title="Export"><Download size={15}/></button><button onClick={()=>open("rename",r)} aria-label={"Rename "+reportName(r)} title="Rename"><Pencil size={15}/></button><button className={styles.historyDelete} onClick={()=>open("delete",r)} aria-label={"Delete "+reportName(r)} title="Delete"><Trash2 size={15}/></button></div></td>
   </tr>)}
  </tbody></table>{!filtered.length&&<div className={styles.historyEmpty}><FileText size={25}/><strong>{history.length?"No matching reports":"No saved reports yet"}</strong><p>{history.length?"Adjust the search or filters.":"Generate a progress report to save a snapshot here."}</p></div>}</div>
  <div className={styles.historyPagination}><span>{filtered.length?"Showing "+(start+1)+"–"+Math.min(start+pageSize,filtered.length)+" of "+filtered.length+" reports":"0 reports"}{filtered.length!==history.length?" · "+history.length+" saved":""}</span><div className={styles.actions}><button aria-label="Previous page" disabled={current<=1} onClick={()=>setPage(current-1)}><ChevronLeft size={15}/></button><span>Page {current} of {pages}</span><button aria-label="Next page" disabled={current>=pages} onClick={()=>setPage(current+1)}><ChevronRight size={15}/></button></div></div>
  {action&&<Modal title={action.kind==="rename"?"Rename report":action.kind==="delete"?"Delete saved report?":"Export saved report"} onClose={()=>setAction(null)} variant={action.kind==="delete"?"confirm":undefined}>
   <form className={styles.historyDialogBody} onSubmit={apply} noValidate>
    <p>{action.report.scope} · {reportTimestamp(action.report.generated)}</p>
    {action.kind==="rename"?<><label>Report name *<input required maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label><p className={styles.foot}>This changes the name in History only, not the report contents or exported document.</p></>:action.kind==="delete"?<p>Delete <strong>{reportName(action.report)}</strong> from this browser? This cannot be undone. Project tasks and previously exported files will not be affected.</p>:<div className={styles.historyActions}><button type="button" onClick={()=>exportFile("pdf")}><Printer size={15}/> Print / Save PDF</button><button type="button" onClick={()=>exportFile("word")}><Download size={15}/> Word</button><button type="button" onClick={()=>exportFile("excel")}><Download size={15}/> Excel</button></div>}
    {actionError&&<p role="alert" className={styles.error}>{actionError}</p>}
    <div className={styles.actions}><button type="button" onClick={()=>setAction(null)}>Cancel</button>{action.kind!=="export"&&<button type="submit" className={action.kind==="delete"?styles.dangerButton:styles.primary}>{action.kind==="rename"?"Save name":"Delete report"}</button>}</div>
   </form>
  </Modal>}
 </section>;
}
