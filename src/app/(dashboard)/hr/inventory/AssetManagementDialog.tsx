"use client";
import {useState,type FormEvent} from "react";
import {Modal} from "@/components/ui/Modal";
import {currentRole,recordActivity,logRecordView} from "@/lib/activity-log";
import type {DemoRow} from "@/components/data/DemoRegister";
import {CONDITIONS,REPAIR_STATES,conditionOf,holderLabel,lookupAsset,historyOf,repairCases,changeCustody,changeCondition,logRepair,type HistoryEvent} from "@/lib/inventory/management.mjs";
import {AssetCamera} from "./AssetCamera";
import styles from "./AssetManagementDialog.module.css";
import { DateInput } from "@/components/ui/DateInput";

const today=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Manila",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const stamp=()=>({id:crypto.randomUUID(),at:new Date().toISOString(),actor:"Demo administrator"});
type Props={rows:DemoRow[];employees:DemoRow[];departments:string[];quantity:(r:DemoRow)=>number;role:string;initialId:string;onClose:()=>void;onSave:(before:DemoRow,next:DemoRow)=>string|null};

function History({events}:{events:HistoryEvent[]}){
 return <div className={styles.history}>{[...events].reverse().map(e=><article key={e.id}><strong>{e.before} → {e.after}</strong><small>{e.kind==="repair"?e.date+" · ":""}{new Date(e.at).toLocaleString("en-PH",{timeZone:"Asia/Manila"})} · {e.actor}</small><p>{e.reason}</p>{e.kind==="repair"&&<small>Case {e.repairId?.slice(0,8)} · Cost {e.cost===""?"not supplied":"PHP "+e.cost}</small>}</article>)}{!events.length&&<p>No recorded history yet. Existing assignments predate this feature.</p>}</div>;
}
function AssetDetails({row,employees,departments,quantity,role,onSave}:{row:DemoRow;employees:DemoRow[];departments:string[];quantity:number;role:string;onSave:Props["onSave"]}){
 const [tab,setTab]=useState("assignment"),[kind,setKind]=useState("employee"),[holder,setHolder]=useState(""),[note,setNote]=useState(""),[condition,setCondition]=useState(""),[repairId,setRepairId]=useState(""),[date,setDate]=useState(today),[status,setStatus]=useState("Reported"),[cost,setCost]=useState(""),[message,setMessage]=useState("");
 let history:HistoryEvent[]=[];let cases:HistoryEvent[]=[];let corrupt=false;
 try{history=historyOf(row);cases=repairCases(row);}catch{corrupt=true;}
 const canEdit=role==="administrator"&&quantity===1&&!corrupt;
 const dept=row.department||employees.find(e=>e.id===row.employeeId)?.department||"Not recorded";
 function submit(e:FormEvent){
  e.preventDefault();setMessage("");
  if(!canEdit||currentRole()!=="administrator"){recordActivity({action:"Access denied",module:"Inventory",recordId:row.id});setMessage("Only the demo administrator may update individually tracked equipment.");return;}
  try{
   const meta=stamp();
   const next=tab==="assignment"?changeCustody(row,employees,departments,{kind,id:holder},note,meta):tab==="condition"?changeCondition(row,condition,note,meta):logRepair(row,{repairId,date,status,cost,description:note},meta,today());
   if(!window.confirm("Confirm this inventory update? It will be recorded in the asset history."))return;
   const error=onSave(row,next);if(error){setMessage(error);return;}
   setMessage("Sample asset updated and recorded in history.");setNote("");setHolder("");setCondition("");setRepairId("");setCost("");setStatus("Reported");
  }catch(error){setMessage(error instanceof Error?error.message:"Unable to update asset.");}
 }
 return <div className={styles.stack}>
  <div className={styles.summary}><div><small>Asset reference</small><strong>{row.code||"Not recorded"}</strong></div><div><small>Assigned holder</small><strong>{holderLabel(row,employees)}</strong></div><div><small>Department</small><strong>{dept}</strong></div><div><small>Condition</small><strong>{conditionOf(row)}</strong></div><div><small>Model / serial</small><strong>{row.model||"—"} / {row.serial||"—"}</strong></div><div><small>On hand</small><strong>{quantity} {quantity===1?"unit":"units"}</strong></div></div>
  {corrupt&&<p role="alert" className={styles.error}>History cannot be read. Changes are disabled to prevent loss of existing history.</p>}
  {quantity!==1&&<p className={styles.notice}>Grouped or unavailable stock is read-only here. Register each accountable physical unit separately before assigning or repairing it.</p>}
  {role!=="administrator"&&<p className={styles.notice}>Read-only employee view. Switch to the demo administrator role to manage custody, condition and repairs. This is not production authorization.</p>}
  <div className={styles.tabs} role="group" aria-label="Asset details">{[["assignment","Assignments"],["condition","Condition"],["repair","Repairs"]].map(([k,label])=><button key={k} type="button" aria-pressed={tab===k} onClick={()=>{setTab(k);setNote("");setMessage("");}}>{label}</button>)}</div>
  {tab==="repair"&&<section className={styles.stack}><h3>Repair cases</h3>{cases.map(c=><article className={styles.case} key={c.repairId}><strong>{c.after} · {c.date}</strong><small>Case {c.repairId?.slice(0,8)} · {c.cost===""?"Cost unknown":"PHP "+c.cost}</small><p>{c.reason}</p></article>)}{!cases.length&&<p>No repair cases recorded.</p>}</section>}
  {canEdit&&<form className={styles.form} onSubmit={submit}>
   <h3>{tab==="assignment"?"Change custodian or return asset":tab==="condition"?"Update condition":"Record repair or follow-up"}</h3>
   {tab==="assignment"?<><label>Custody type<select value={kind} onChange={e=>{setKind(e.target.value);setHolder("");}}><option value="employee">Employee</option><option value="department">Department</option><option value="unassigned">Return / unassigned</option></select></label>{kind!=="unassigned"&&<label>{kind==="employee"?"New employee":"New department"}<select required value={holder} onChange={e=>setHolder(e.target.value)}><option value="">Select…</option>{kind==="employee"?employees.filter(x=>["active","on-leave"].includes(x.status)).map(x=><option value={x.id} key={x.id}>{x.name} · {x.department}</option>):departments.map(d=><option key={d} value={d}>{d}</option>)}</select></label>}</>:tab==="condition"?<label>New condition *<select required value={condition} onChange={e=>setCondition(e.target.value)}><option value="">Select…</option>{CONDITIONS.map(c=><option key={c}>{c}</option>)}</select></label>:<><label>Repair case<select value={repairId} onChange={e=>{setRepairId(e.target.value);const c=cases.find(x=>x.repairId===e.target.value);setStatus(c?.after||"Reported");setCost(c?.cost||"");}}><option value="">New case</option>{cases.filter(c=>!["Completed","Cancelled"].includes(c.after)).map(c=><option key={c.repairId} value={c.repairId}>{c.repairId?.slice(0,8)} · {c.after}</option>)}</select></label><label>Repair date *<DateInput required max={today()} value={date} onChange={e=>setDate(e.target.value)}/></label><label>Status<select value={status} onChange={e=>setStatus(e.target.value)}>{REPAIR_STATES.map(s=><option key={s}>{s}</option>)}</select></label><label>Reported total cost (PHP, optional)<input type="number" min="0" max="999999999.99" step=".01" value={cost} onChange={e=>setCost(e.target.value)}/></label><p className={styles.notice}>Repair records are operational notes only; no expense or payment is posted.</p></>}
   <label>{tab==="repair"?"Repair description / update":"Reason for change"}<textarea required maxLength={500} rows={3} value={note} onChange={e=>setNote(e.target.value)}/></label><button className={styles.primary} type="submit">Confirm {tab==="assignment"?"custody change":tab==="condition"?"condition":"repair update"}</button>
  </form>}
  {message&&<p role="status">{message}</p>}
  <h3>{tab==="assignment"?"Assignment history":tab==="condition"?"Condition history":"Repair history"}</h3>
  <History events={history.filter(e=>e.kind===tab)}/>
 </div>;
}
export function AssetManagementDialog(props:Props){
 const [assetId,setAssetId]=useState(props.initialId),[query,setQuery]=useState(""),[error,setError]=useState("");
 const row=props.rows.find(r=>r.id===assetId);
 function lookup(code:string){setQuery(code);const match=lookupAsset(props.rows,code);setError(match.error);if(match.id){logRecordView("Inventory",match.id);setAssetId(match.id);}else setAssetId("");}
 return <Modal title={row?row.name||"Asset details":"Scan inventory asset"} subtitle={row?"Asset accountability and maintenance":"QR code · Code 128 · Manual reference"} size="lg" onClose={props.onClose} footer={<><button className={styles.secondary} type="button" onClick={props.onClose}>Close</button>{row&&<button className={styles.primary} type="button" onClick={()=>{setAssetId("");setQuery("");setError("");}}>Scan another</button>}</>}>
  {row?<AssetDetails key={row.id} row={row} employees={props.employees} departments={props.departments} quantity={props.quantity(row)} role={props.role} onSave={props.onSave}/>:<div className={styles.stack}><p>Scan a Phase 1 label with your phone or enter its permanent asset reference. Lookup uses the inventory available in this browser.</p><AssetCamera onDetected={lookup}/><form className={styles.lookup} onSubmit={e=>{e.preventDefault();lookup(query);}}><label>Asset reference *<input required maxLength={128} autoComplete="off" value={query} placeholder="e.g. EQ-IT-0001" onChange={e=>setQuery(e.target.value)}/></label><button className={styles.primary} type="submit">Find asset</button></form>{error&&<p className={styles.error} role="alert">{error}</p>}<p className={styles.notice}>Demo records only. Cross-device lookup and real permissions require the shared backend.</p></div>}
 </Modal>;
}
