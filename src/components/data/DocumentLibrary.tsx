"use client";
import {Zoomable} from "./Zoomable";
import {useFocusRecord} from "@/lib/focus";
import {logRecordView,recordActivity} from "@/lib/activity-log";
import {StatusBadge} from "@/components/data/StatusBadge";
import {Select} from "@/components/ui/Select";
import { DOCUMENT_TYPES } from "@/lib/form-options";
import { useState,type FormEvent } from "react";
import { ChevronRight,FileText,Plus } from "lucide-react";
import { ImageUpload } from "./ImageUpload";
import { Toolbar } from "./Toolbar";
import { ScannerDemoLauncher } from "@/components/document-scanner/DocumentScanner";
import { CompactTabs } from "./CompactNavigation";
import { useDemoRecords,safeExternalUrl } from "@/lib/demo/records";
import { Modal } from "@/components/ui/Modal";
import styles from "./OperationalDraft.module.css";
import doc from "./DocumentLibrary.module.css";
type DocumentRecord={id:string;title:string;category:string;module:string;owner:string;url:string;preview?:string;version:number;updated:string;archived:boolean;previous:{url:string;version:number;updated:string}[]};
const modules=["Corporate","Services & Brand","Network","Sourcing & Events","HR & Admin","Forms & Budgets","Financials"];
const seeds:DocumentRecord[]=[
 {id:"doc-corporate",title:"Accreditation certificate",category:"Certificate",module:"Corporate",owner:"",url:"",version:1,updated:"",archived:false,previous:[]},
 {id:"doc-procurement",title:"Procurement manual",category:"SOP",module:"Sourcing & Events",owner:"",url:"",version:1,updated:"",archived:false,previous:[]},
 {id:"doc-training",title:"Training resource",category:"Training",module:"HR & Admin",owner:"",url:"",version:1,updated:"",archived:false,previous:[]},
 {id:"doc-tariff",title:"Master tariff workbook",category:"Tariff",module:"Sourcing & Events",owner:"",url:"",version:1,updated:"",archived:false,previous:[]},
 {id:"doc-report",title:"Daily sales report template",category:"Report",module:"Forms & Budgets",owner:"",url:"",version:1,updated:"",archived:false,previous:[]},
 {id:"doc-brand",title:"Official brand guidelines",category:"Brand asset",module:"Services & Brand",owner:"",url:"",version:1,updated:"",archived:false,previous:[]}
];
const blank={title:"",category:"",module:"Corporate",owner:"",url:"",preview:""};
const fileType=(url:string)=>{try{const ext=new URL(url).pathname.split(".").pop()||"";return /^[a-z0-9]{2,5}$/i.test(ext)?ext.toUpperCase():"—";}catch{return "—";}};
const fmt=(iso:string)=>iso?new Date(iso).toLocaleDateString("en-PH",{year:"numeric",month:"short",day:"numeric"}):"—";
export const useDocuments=()=>useDemoRecords("met-demo-document-index-v1",seeds);
export function DocumentLibrary({initialModule}:{initialModule?:string}){
 const [rows,save]=useDocuments();
 const [query,setQuery]=useState("");const [moduleFilter,setModuleFilter]=useState(initialModule||"All modules");
 const [edit,setEdit]=useState<string|null>(null),[form,setForm]=useState(blank),[status,setStatus]=useState(""),[fieldError,setFieldError]=useState<{key:string;text:string}|null>(null);
 const [tab,setTab]=useState<"active"|"archived"|"all">("active");const [view,setView]=useState<"table"|"cards">("cards");const [detail,setDetail]=useState<string|null>(null);
 const visible=rows.filter(x=>(tab==="all"||(tab==="archived")===x.archived)&&(moduleFilter==="All modules"||x.module===moduleFilter)&&[x.title,x.category,x.owner,x.module].join(" ").toLowerCase().includes(query.toLowerCase()));
 const detailRow=rows.find(x=>x.id===detail)||null;
 function openDetail(id:string){logRecordView("Documents",id);setDetail(id);}
 useFocusRecord(id=>rows.some(x=>x.id===id),id=>{setTab("all");setModuleFilter("All modules");setQuery("");openDetail(id);});
 function start(x?:DocumentRecord){setEdit(x?.id||"new");setForm(x?{title:x.title,category:x.category,module:x.module,owner:x.owner,url:x.url,preview:x.preview||""}:{...blank,module:initialModule||blank.module});setStatus("");setFieldError(null);}
 function submit(e:FormEvent){e.preventDefault();setFieldError(null);if(!form.title.trim()){setFieldError({key:"title",text:"Title is required."});return;}if(!form.category.trim()){setFieldError({key:"category",text:"Document type is required."});return;}const url=form.url.trim()?safeExternalUrl(form.url.trim()):"";if(url===null){setFieldError({key:"url",text:"Use a public HTTPS source URL."});return;}const old=rows.find(x=>x.id===edit);const updated=new Date().toISOString();const replaced=!!old&&old.url!==url;const record:DocumentRecord={...form,title:form.title.trim(),category:form.category.trim(),owner:form.owner.trim(),url,id:old?.id||crypto.randomUUID(),version:(old?.version||1)+(replaced?1:0),updated,archived:old?.archived||false,previous:replaced?[...(old?.previous||[]),{url:old!.url,version:old!.version,updated:old!.updated}]:old?.previous||[]};if(save(old?rows.map(x=>x.id===old.id?record:x):[record,...rows])){setEdit(null);setStatus("Sample document reference saved in this browser.");}else setStatus("Browser storage unavailable; changes not saved.");}
 function archive(x:DocumentRecord){setStatus(save(rows.map(r=>r.id===x.id?{...r,archived:!r.archived}:r))?"Document status updated.":"Could not save document status.");}
 const sourceOf=(x:DocumentRecord)=>safeExternalUrl(x.url);
 const groups=Array.from(new Set(visible.map(x=>x.module))).sort((m,n)=>modules.indexOf(m)-modules.indexOf(n));
 const thumb=(x:DocumentRecord,large=false)=>x.preview?
  // eslint-disable-next-line @next/next/no-img-element
  (large?<Zoomable src={x.preview} alt={x.title+" preview"}><img src={x.preview} alt={x.title+" preview"} className={doc.previewLg}/></Zoomable>:<img src={x.preview} alt="" className={doc.thumb}/>)
  :<div className={large?doc.previewLg:doc.thumb} role="img" aria-label={x.title+" — preview pending"}><FileText size={large?34:26} aria-hidden="true"/><span>{x.category||"Document"}</span></div>;
 const card=(x:DocumentRecord)=><article key={x.id} className={doc.card} role="button" tabIndex={0} aria-haspopup="dialog" aria-label={x.title+" — view details"} onClick={()=>openDetail(x.id)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openDetail(x.id);}}}>
  {thumb(x)}
  <div className={doc.head}><div className={doc.headText}><h3 className={doc.name}>{x.title}</h3><p className={doc.kind}>{x.category}</p><StatusBadge status={x.archived?"Archived":sourceOf(x)?"Source linked":"Awaiting source"}/></div><ChevronRight size={18} className={doc.chevron} aria-hidden="true"/></div>
  <dl className={doc.key}><div><dt>Custodian</dt><dd>{x.owner||"Not assigned"}</dd></div><div><dt>Version</dt><dd>v{x.version}</dd></div></dl>
 </article>;
 return <section className={styles.stack}><div className={styles.header}><div><h1>Document Library</h1><p>Searchable references to company resources, grouped by module.</p></div><button className={styles.primary} onClick={()=>start()}><Plus size={16} aria-hidden="true"/>Add reference</button></div>
 <ScannerDemoLauncher />
 {edit&&<Modal title={edit==="new"?"Add document reference":"Edit document reference"} onClose={()=>setEdit(null)}><form className={styles.stack} onSubmit={submit} noValidate><div className={styles.fields}><ImageUpload label="Document preview" value={form.preview} onChange={v=>setForm(o=>({...o,preview:v}))} help="Optional image or scan shown on the card and in the details."/>{(["title","owner","url"] as const).map(k=><label key={k}>{({title:"Title",owner:"Demo custodian",url:"Public HTTPS source URL (optional)"})[k]}{k==="title"?" *":""}<input required={k==="title"} value={form[k]} maxLength={k==="url"?2048:160} onChange={e=>setForm(o=>({...o,[k]:e.target.value}))}/>{fieldError?.key===k&&<p role="alert" className={styles.fieldError}>{fieldError.text}</p>}</label>)}<label>Document type *<Select required value={form.category} onChange={e=>setForm(o=>({...o,category:e.target.value}))}><option value="">Select type</option>{Array.from(new Set([...DOCUMENT_TYPES,form.category].filter(Boolean))).map(t=><option key={t}>{t}</option>)}</Select>{fieldError?.key==="category"&&<p role="alert" className={styles.fieldError}>{fieldError.text}</p>}</label><label>Module<Select value={form.module} onChange={e=>setForm(o=>({...o,module:e.target.value}))}>{modules.map(m=><option key={m}>{m}</option>)}</Select></label></div><div className={`${styles.actions} ${styles.formActions}`}><button type="button" onClick={()=>setEdit(null)}>Cancel</button><button className={styles.primary}>Save reference</button></div></form></Modal>}
 {detailRow&&<Modal title={detailRow.title} subtitle={detailRow.module+" · "+detailRow.category} size="lg" onClose={()=>setDetail(null)} footer={<><button type="button" data-dismiss="" className={doc.ghost} onClick={()=>setDetail(null)}>Close</button><button type="button" className={doc.ghost} onClick={()=>{archive(detailRow);setDetail(null);}}>{detailRow.archived?"Restore":"Archive"}</button><button type="button" className={doc.primaryBtn} onClick={()=>{const r=detailRow;setDetail(null);start(r);}}>Edit</button></>}>
  <div className={doc.modalGrid}>
   <div className={doc.modalPreview}>{thumb(detailRow,true)}</div>
   <div className={doc.modalInfo}>
    <table className={doc.kv}><tbody>
     <tr><th scope="row">Module</th><td>{detailRow.module}</td></tr>
     <tr><th scope="row">Document type</th><td>{detailRow.category}</td></tr>
     <tr><th scope="row">Custodian</th><td>{detailRow.owner||"Not assigned"}</td></tr>
     <tr><th scope="row">Status</th><td>{detailRow.archived?"Archived":"Active"}</td></tr>
     <tr><th scope="row">Last updated</th><td>{fmt(detailRow.updated)}</td></tr>
     <tr><th scope="row">Source</th><td>{sourceOf(detailRow)?<a href={sourceOf(detailRow)!} target="_blank" rel="noopener noreferrer" onClick={()=>recordActivity({action:"Opened source",module:"Documents",recordId:detailRow.id})}>Open source</a>:"Awaiting source"}</td></tr>
    </tbody></table>
    {detailRow.previous.length>0&&<div><h3 className={doc.subhead}>Version history</h3><table className={doc.history}><thead><tr><th>Version</th><th>Updated</th><th>Source</th></tr></thead><tbody>
     <tr><td>v{detailRow.version} <span className={doc.current}>Current</span></td><td>{fmt(detailRow.updated)}</td><td>{sourceOf(detailRow)?<a href={sourceOf(detailRow)!} target="_blank" rel="noopener noreferrer" onClick={()=>recordActivity({action:"Opened source",module:"Documents",recordId:detailRow.id})}>Open source</a>:"Not supplied"}</td></tr>
     {[...detailRow.previous].reverse().map(p=><tr key={p.version}><td>v{p.version}</td><td>{fmt(p.updated)}</td><td>{safeExternalUrl(p.url)?<a href={safeExternalUrl(p.url)!} target="_blank" rel="noopener noreferrer" onClick={()=>recordActivity({action:"Opened source",module:"Documents",recordId:detailRow.id})}>Open source</a>:"Not supplied"}</td></tr>)}
    </tbody></table></div>}
   </div>
  </div></Modal>}
 {status&&<p role="status" className={/saved|updated|restored|archived|deleted|created|added|copied|removed/i.test(status)?styles.msgSuccess:styles.msgError}>{status}</p>}
 <CompactTabs label="Document status" value={tab} onChange={v=>setTab(v as typeof tab)} items={[{value:"active",label:"Active",count:rows.filter(x=>!x.archived).length},{value:"archived",label:"Archived",count:rows.filter(x=>x.archived).length},{value:"all",label:"All",count:rows.length}]}/>
 <Toolbar search={{value:query,onChange:setQuery,placeholder:"Search documents…"}} filters={[{key:"module",label:"Module",value:moduleFilter==="All modules"?"":moduleFilter,onChange:v=>setModuleFilter(v||"All modules"),options:[{value:"",label:"All modules"},...modules.map(m=>({value:m,label:m}))]}]} view={{value:view,onChange:setView}}/>
 {view==="cards"?<div className={styles.cardGroups}>{groups.map(g=><section key={g}><div className={styles.cardGroupHead}><h2 className={styles.cardGroupTitle}>{g}</h2><span className={styles.cardGroupCount}>{visible.filter(x=>x.module===g).length}</span></div><div className={`${styles.certGrid} ${styles.certGridCompact} stagger`}>{visible.filter(x=>x.module===g).map(x=><div key={x.id}>{card(x)}</div>)}</div></section>)}{!visible.length&&<p className={styles.empty}>No matching document references.</p>}</div>
 :<div className={`${styles.tableWrap} ${doc.tableWrap}`}><table className={doc.table}><colgroup><col style={{width:"34%"}}/><col style={{width:"16%"}}/><col style={{width:"12%"}}/><col style={{width:"16%"}}/><col style={{width:"12%"}}/><col style={{width:"10%"}}/></colgroup><thead><tr>{["Document","Category","File type","Date uploaded","Status",""].map((t,i)=><th key={i} className={i===5?doc.actionsCol:undefined}>{t}</th>)}</tr></thead><tbody>{visible.map(x=><tr key={x.id}><td><button type="button" className={`${styles.linkCell} ${doc.nameBtn}`} onClick={()=>openDetail(x.id)}>{x.title}</button></td><td>{x.category}</td><td>{fileType(x.url)}</td><td>{fmt(x.updated)}</td><td><StatusBadge status={x.archived?"Archived":"Active"}/></td><td className={doc.actionsCol}><button type="button" className={doc.rowEdit} onClick={()=>start(x)}>Edit</button></td></tr>)}</tbody></table>{!visible.length&&<p className={styles.empty}>No matching document references.</p>}</div>}</section>;
}
