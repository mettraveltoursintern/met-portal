"use client";
import {useState} from "react";
import {recordActivity} from "@/lib/activity-log";
import {useFocusRecord} from "@/lib/focus";
import {DOCUMENT_CATEGORIES,DOCUMENT_TYPES} from "@/lib/form-options";
import {useDemoRecords,safeExternalUrl} from "@/lib/demo/records";
import {usePermits} from "@/lib/demo/corporate";
import {ScannerDemoLauncher} from "@/components/document-scanner/DocumentScanner";
import {CompactTabs} from "./CompactNavigation";
import {DemoRegister,SourceLink,opts,type DemoRow,type FieldSpec} from "./DemoRegister";
import {PermitCard} from "./PermitCard";
import {StatusBadge} from "./StatusBadge";
import {field} from "./HrTools";
import {ArchiveButton,permitDateError,permitFields,useManilaDate,withPermitStatus} from "./permit-records";
import styles from "./OperationalDraft.module.css";
import doc from "./DocumentLibrary.module.css";

type Version={url:string;version:number;updated:string};
type DocumentRecord={id:string;title:string;category:string;module:string;owner:string;url:string;preview?:string;version:number;updated:string;archived:boolean;previous:Version[]};
const modules=["Corporate","Services & Brand","Network","Sourcing & Events","HR & Admin","Forms & Budgets","Financials"];
const seeds:DocumentRecord[]=[
 {id:"doc-corporate",title:"Accreditation certificate",category:"Certificate",module:"Corporate",owner:"",url:"",version:1,updated:"",archived:false,previous:[]},
 {id:"doc-procurement",title:"Procurement manual",category:"SOP",module:"Sourcing & Events",owner:"",url:"",version:1,updated:"",archived:false,previous:[]},
 {id:"doc-training",title:"Training resource",category:"Training",module:"HR & Admin",owner:"",url:"",version:1,updated:"",archived:false,previous:[]},
 {id:"doc-tariff",title:"Master tariff workbook",category:"Tariff",module:"Sourcing & Events",owner:"",url:"",version:1,updated:"",archived:false,previous:[]},
 {id:"doc-report",title:"Daily sales report template",category:"Report",module:"Forms & Budgets",owner:"",url:"",version:1,updated:"",archived:false,previous:[]},
 {id:"doc-brand",title:"Official brand guidelines",category:"Brand asset",module:"Services & Brand",owner:"",url:"",version:1,updated:"",archived:false,previous:[]}
];
const categories=Array.from(new Set([...DOCUMENT_CATEGORIES,...DOCUMENT_TYPES]));
const referenceFields=(current:string):FieldSpec[]=>[field("photo","Document preview",false,{type:"image",help:"Optional image or scan shown on the card and in the details."}),field("title","Title",true),field("category","Document type",true,{options:opts(Array.from(new Set([...DOCUMENT_TYPES,current].filter(Boolean))))}),field("module","Module",true,{options:opts(modules)}),field("custodian","Demo custodian"),field("source","Public HTTPS source URL",false,{type:"url"})];
const blank:DemoRow={id:"",title:"",category:"",module:"Corporate",custodian:"",source:"",photo:""};
const fileType=(url:string)=>{try{const ext=new URL(url).pathname.split(".").pop()||"";return /^[a-z0-9]{2,5}$/i.test(ext)?ext.toUpperCase():"";}catch{return "";}};
const fmt=(iso:string)=>iso?new Date(iso).toLocaleDateString("en-PH",{year:"numeric",month:"short",day:"numeric"}):"—";
const asRow=(x:DocumentRecord):DemoRow=>({id:x.id,title:x.title,category:x.category,module:x.module,custodian:x.owner,source:x.url,photo:x.preview||"",version:String(x.version),updated:x.updated,archived:x.archived?"true":"",origin:"library",status:x.archived?"Archived":safeExternalUrl(x.url)?"Source linked":"Awaiting source"});
export const useDocuments=()=>useDemoRecords("met-demo-document-index-v1",seeds);

function History({record}:{record?:DocumentRecord}){
 if(!record?.previous.length)return null;
 const link=(url:string)=>{const href=safeExternalUrl(url);return href?<a href={href} target="_blank" rel="noopener noreferrer" onClick={()=>recordActivity({action:"Opened source",module:"Documents",recordId:record.id})}>Open source</a>:"Not supplied";};
 return <div><h3 className={doc.subhead}>Version history</h3><table className={doc.history}><thead><tr><th>Version</th><th>Updated</th><th>Source</th></tr></thead><tbody>
  <tr><td>v{record.version} <span className={doc.current}>Current</span></td><td>{fmt(record.updated)}</td><td>{link(record.url)}</td></tr>
  {[...record.previous].reverse().map(p=><tr key={p.version}><td>v{p.version}</td><td>{fmt(p.updated)}</td><td>{link(p.url)}</td></tr>)}
 </tbody></table></div>;
}

export function DocumentLibrary(){
 const [docs,saveDocs]=useDocuments();
 // Permits are read from their own store, never copied, so each one exists exactly once.
 const [permits,savePermits]=usePermits();
 const asOf=useManilaDate();
 const [tab,setTab]=useState<"active"|"archived"|"all">("active");
 const [message,setMessage]=useState("");
 const all:DemoRow[]=[...permits.map(x=>({...withPermitStatus(x,asOf),module:"Corporate",origin:"permit"})),...docs.map(asRow)];
 const rows=all.filter(x=>tab==="all"||(tab==="archived")===!!x.archived);
 useFocusRecord(id=>!rows.some(x=>x.id===id)&&all.some(x=>x.id===id),()=>setTab("all"),false);

 const asPermit=(row:DemoRow)=>{const next={...row};delete next.origin;delete next.module;return next;};
 function save(next:DemoRow[]){
  const changed=next.filter(x=>!rows.includes(x));
  const permitChanges=changed.filter(x=>x.origin==="permit");
  if(permitChanges.length&&!savePermits(permits.map(p=>{const hit=permitChanges.find(x=>x.id===p.id);return hit?asPermit(hit):p;})))return false;
  const referenceChanges=changed.filter(x=>x.origin!=="permit");
  if(!referenceChanges.length)return true;
  const records=referenceChanges.map(row=>{const old=docs.find(x=>x.id===row.id);const replaced=!!old&&old.url!==row.source;return {id:row.id,title:row.title,category:row.category,module:row.module,owner:row.custodian||"",url:row.source||"",preview:row.photo||"",version:(old?.version||1)+(replaced?1:0),updated:new Date().toISOString(),archived:old?.archived||false,previous:replaced?[...old.previous,{url:old.url,version:old.version,updated:old.updated}]:old?.previous||[]};});
  return saveDocs([...records.filter(r=>!docs.some(x=>x.id===r.id)),...docs.map(x=>records.find(r=>r.id===x.id)||x)]);
 }
 function toggle(row:DemoRow){
  const saved=row.origin==="permit"?savePermits(permits.map(x=>x.id===row.id?{...x,archived:x.archived?"":"true"}:x)):saveDocs(docs.map(x=>x.id===row.id?{...x,archived:!x.archived}:x));
  setMessage(saved?(row.archived?"Document restored.":"Document archived."):"Could not save document status.");
 }
 const history=(row:DemoRow)=>row.origin==="library"?<History record={docs.find(x=>x.id===row.id)}/>:null;
 const count=(archived:boolean)=>all.filter(x=>!!x.archived===archived).length;

 return <DemoRegister allowCards compactCards defaultView="cards" title="Company Documents" description="Searchable references to company resources, including accreditations and permits." addLabel="Add Document" rows={rows} save={save} defaults={blank}
  fields={referenceFields("")} fieldsFor={row=>row.origin==="permit"?permitFields:referenceFields(row.category)} validate={permitDateError}
  renderCard={(x,edit)=><PermitCard row={x} asOf={asOf} onEdit={edit} onArchive={()=>toggle(x)} extra={history(x)}/>}
  recordAction={x=><ArchiveButton row={x} onToggle={()=>toggle(x)}/>} detailExtra={history}
  groupCards={{key:x=>x.category,order:categories}}
  filters={[{key:"category",label:"Category"},{key:"module",label:"Module",options:opts(modules)}]}
  columns={[{label:"Document",render:x=><>{x.title}<small>{x.issuer||x.module}</small></>},{label:"Category",render:x=><>{x.category}<small>{fileType(x.source)}</small></>},{label:"Custodian",render:x=>x.custodian||"Unassigned"},{label:"Expiry / updated",render:x=>x.origin==="permit"?x.expiry||"Not entered":fmt(x.updated)},{label:"Status",render:x=><StatusBadge status={x.status}/>},{label:"Source",render:x=><SourceLink value={x.source}/>}]}
  extra={<><ScannerDemoLauncher />{message&&<p role="status" className={message.startsWith("Could not")?styles.msgError:styles.msgSuccess}>{message}</p>}<CompactTabs label="Document status" value={tab} onChange={v=>setTab(v as typeof tab)} items={[{value:"active",label:"Active",count:count(false)},{value:"archived",label:"Archived",count:count(true)},{value:"all",label:"All",count:all.length}]}/></>}/>;
}
