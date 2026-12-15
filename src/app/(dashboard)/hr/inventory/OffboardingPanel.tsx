"use client";
import {useState,type FormEvent} from "react";
import {useAssets,useEmployees} from "@/lib/demo/hr";
import {useOrders,receivedQty} from "@/lib/demo/workflows";
import {useDemoRecords} from "@/lib/demo/records";
import {useDemoRole,currentRole,recordActivity,logRecordView} from "@/lib/activity-log";
import {CONDITIONS,conditionOf,holderLabel,historyOf} from "@/lib/inventory/management.mjs";
import {CASE_KEY,assignedTo,startCase,checklist,clearanceStatus,updateCase,returnAsset,type ClearanceCase} from "@/lib/inventory/offboarding.mjs";
import type {DemoRow} from "@/components/data/DemoRegister";
import {Metrics} from "@/components/data/DemoRegister";
import {StatusBadge} from "@/components/data/StatusBadge";
import {Modal} from "@/components/ui/Modal";
import styles from "@/components/data/OperationalDraft.module.css";
import local from "./OffboardingPanel.module.css";

const seed:ClearanceCase[]=[];
const stamp=()=>({id:crypto.randomUUID(),at:new Date().toISOString(),actor:"Demo administrator"});
const latest=(cases:ClearanceCase[],id:string)=>cases.find(c=>c.employeeId===id);
const fmt=(value:string)=>new Date(value).toLocaleString("en-PH",{timeZone:"Asia/Manila"});
function returnEvidence(row:DemoRow|null,eventId:string){try{return row&&eventId?historyOf(row).find(e=>e.id===eventId):undefined;}catch{return undefined;}}
const describe:Record<string,string>={"Started":"Start inventory clearance","Cleared":"Confirm inventory clearance","Cancelled":"Cancel clearance case","Reopened":"Reopen clearance","Reported missing":"Report missing equipment","Return":"Verify physical return","Verified return":"Verify previously released equipment","Resolved condition":"Resolve returned condition issue"};
type Pending={action:string;assetId?:string};
function ActionDialog({pending,onClose,onConfirm}:{pending:Pending;onClose:()=>void;onConfirm:(reason:string,condition:string)=>string|null}){
 const [reason,setReason]=useState(""),[condition,setCondition]=useState(""),[confirmed,setConfirmed]=useState(false),[error,setError]=useState("");
 const inspection=["Return","Verified return"].includes(pending.action);
 function submit(e:FormEvent){e.preventDefault();if(!confirmed)return;const err=onConfirm(reason,condition);if(err)setError(err);else onClose();}
 return <Modal title={describe[pending.action]} onClose={onClose} size="md"><form className={styles.stack} onSubmit={submit}>
 {inspection&&<><p>Confirm that the physical equipment was received and inspected. A code scan or a changed holder alone does not establish a return.</p><label>Condition at return *<select required value={condition} onChange={e=>setCondition(e.target.value)}><option value="">Select observed condition</option>{CONDITIONS.map(c=><option key={c}>{c}</option>)}</select></label></>}
 {pending.action==="Resolved condition"&&<p>Record the authorized resolution of the damage or repair concern. This does not approve a deduction, write-off or payment.</p>}
 {pending.action==="Cleared"&&<p>This records inventory clearance only. It does not terminate employment, revoke accounts or approve final pay.</p>}
 {pending.action==="Reported missing"&&<p>The equipment stays assigned and blocks clearance until recovered and verified.</p>}
 <label>{inspection?"Inspection / return notes":"Reason / resolution notes"}<textarea required maxLength={500} rows={4} value={reason} onChange={e=>setReason(e.target.value)}/></label>
 <label className={styles.check}><input type="checkbox" required checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>I confirm this sample action and its recorded details.</label>
 {error&&<p role="alert" className={local.error}>{error}</p>}
 <div className={styles.actions}><button type="button" onClick={onClose}>Cancel</button><button type="submit" className={styles.primary} disabled={!confirmed}>Confirm</button></div>
 </form></Modal>;
}
export function OffboardingPanel(){
 const role=useDemoRole();
 const [employees]=useEmployees(),[assets,saveAssets]=useAssets(),[orders]=useOrders(),[cases,saveCases]=useDemoRecords(CASE_KEY,seed);
 const [query,setQuery]=useState(""),[filter,setFilter]=useState("all"),[selected,setSelected]=useState(""),[pending,setPending]=useState<Pending|null>(null),[message,setMessage]=useState("");
 const qty=(row:DemoRow)=>Number(row.quantity)+receivedQty(orders,row.id);
 const profiles=employees.map(employee=>{const c=latest(cases,employee.id);const items=c&&c.status!=="cancelled"?checklist(c,employee,assets,qty):[];const count=assets.filter(r=>assignedTo(r,employee)).length;return {employee,c,items,count,status:clearanceStatus(c,items)};});
 const profile=profiles.find(p=>p.employee.id===selected);
 const rows=profiles.filter(p=>[p.employee.name,p.employee.code,p.employee.department].join(" ").toLowerCase().includes(query.trim().toLowerCase())&&(filter==="all"||filter==="cases"&&!!p.c&&p.c.status!=="cancelled"||filter==="flagged"&&(p.items.some(i=>!i.ready)||p.employee.status==="inactive"&&p.count>0)));
 const ambiguous=assets.filter(r=>!r.employeeId&&r.assigned&&r.assigned.toLowerCase()!=="unassigned"&&!r.department);
 const canEdit=role==="administrator";
 function open(p:Pending){setMessage("");setPending(p);}
 function perform(reason:string,condition:string):string|null{
  if(!profile||!pending)return "Select an employee and action.";
  if(currentRole()!=="administrator"){recordActivity({action:"Access denied",module:"Inventory offboarding",recordId:profile.employee.id});return "Demo administrator permission is required.";}
  try{
   const {employee,c,items}=profile;
   const meta=stamp();
   if(pending.action==="Started"){
    if(c&&c.status!=="cancelled")return "An existing clearance case is already available.";
    const next=startCase(employee,assets,meta,reason);
    if(!saveCases([next,...cases]))return "Browser storage unavailable; case not saved.";
    recordActivity({action:"Created",module:"Inventory offboarding",recordId:next.id});
   }else{
    if(!c)return "Start a clearance case first.";
    if(pending.action==="Return"){
     const item=items.find(i=>i.id===pending.assetId);
     if(!item?.row)return "Asset is not available.";
     const next=returnAsset(c,employee,item.row,employees,qty(item.row),condition,reason,meta);
     if(!saveAssets(assets.map(r=>r.id===next.id?next:r)))return "Browser storage unavailable; return not saved.";
     recordActivity({action:"Updated",module:"Inventory offboarding",recordId:c.id,changes:[{field:"verified asset return"}]});
    }else{
     const next=updateCase(c,pending.action,meta,reason,items,pending.assetId,condition);
     if(!saveCases(cases.map(r=>r.id===next.id?next:r)))return "Browser storage unavailable; clearance update not saved.";
     recordActivity({action:pending.action==="Cleared"?"Approved":"Updated",module:"Inventory offboarding",recordId:c.id,changes:[{field:"clearance action",after:pending.action}]});
    }
   }
   setMessage("Sample action recorded successfully.");return null;
  }catch(e){return e instanceof Error?e.message:"Unable to save clearance action.";}
 }
 function select(id:string){setSelected(id);setMessage("");const c=latest(cases,id);logRecordView("Inventory offboarding",c?.id||id);}
 if(role!=="administrator")return <section className={styles.stack}><div className={styles.header}><div><h1>Inventory clearance</h1><p>Employee offboarding and equipment accountability.</p></div></div><p className={styles.notice}>This sample clearance register is restricted to demo administrators. Use the profile menu to switch roles. Production permissions are not yet implemented.</p></section>;
 return <section className={styles.stack}>
 <div className={styles.header}><div><h1>Inventory clearance</h1><p>Track company equipment and verify physical returns before recording an employee’s inventory clearance.</p></div><span data-tabs-slot=""/></div>
 <Metrics items={[{label:"Open clearance cases",value:profiles.filter(p=>p.c?.status==="open").length},{label:"Outstanding / review",value:profiles.filter(p=>p.items.some(i=>!i.ready)||p.employee.status==="inactive"&&p.count>0).length},{label:"Cleared cases",value:profiles.filter(p=>p.status==="Cleared").length}]}/>
 <p className={styles.notice}>Demo only. Inventory clearance is separate from HR termination, final pay, and other offboarding steps. Current assignments are read from the shared inventory register.</p>
 {ambiguous.length>0&&<details className={styles.panel}><summary>Unlinked legacy holder records ({ambiguous.length})</summary><p className={styles.muted}>Review free-text holder labels before relying on clearance. No employee identity is guessed. Resolve the correct custodian through Inventory → Manage.</p>{ambiguous.map(r=><p key={r.id}>{r.code||r.id} · {r.name} · {r.assigned}</p>)}</details>}
 <div className={local.filters}><label>Find employee<input placeholder="Name, employee ID or department" value={query} onChange={e=>setQuery(e.target.value)}/></label><label>Show<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All employees</option><option value="cases">Clearance cases</option><option value="flagged">Outstanding / flagged</option></select></label></div>
 <div className={styles.tableWrap}><table><thead><tr>{["Employee","Employment status","Assigned records","Inventory clearance",""].map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>{rows.map(p=><tr key={p.employee.id}><td><strong>{p.employee.name}</strong><small>{p.employee.code} · {p.employee.department}</small></td><td><StatusBadge status={p.employee.status}/></td><td>{p.count}{p.employee.status==="inactive"&&p.count>0&&<small className={local.error}>Inactive · assets outstanding</small>}</td><td><span className={p.status==="Cleared"?local.success:p.items.some(i=>!i.ready)?local.error:undefined}>{p.status}</span></td><td><button type="button" onClick={()=>select(p.employee.id)}>Review</button></td></tr>)}</tbody></table>{!rows.length&&<p className={styles.empty}>No matching employees.</p>}</div>
 {profile&&<Modal title={profile.employee.name+" — inventory clearance"} subtitle={profile.employee.code+" · "+profile.employee.department} size="lg" onClose={()=>{setSelected("");setPending(null);}}><div className={styles.stack}>
 <div className={local.summary}><div><small>Employment status</small><strong>{profile.employee.status}</strong></div><div><small>Currently assigned records</small><strong>{profile.count}</strong></div><div><small>Clearance</small><strong>{profile.status}</strong></div></div>
 {(!profile.c||profile.c.status==="cancelled")?<><h3>Current equipment</h3>{assets.filter(r=>assignedTo(r,profile.employee)).map(r=><article key={r.id} className={local.item}><strong>{r.name} · {r.code}</strong><small>{conditionOf(r)} · {qty(r)} unit(s){!r.employeeId?" · Unlinked holder":""}</small></article>)}{profile.count===0&&<p>No currently assigned records found. Verify the inventory before confirming clearance.</p>}{canEdit&&<button className={styles.primary} onClick={()=>open({action:"Started"})}>Start inventory clearance</button>}</>:<>
 <div className={styles.actions}><span className={styles.muted}>Case {profile.c.id.slice(0,8)} · Started {fmt(profile.c.startedAt)}</span>{profile.c.status==="cleared"?<button onClick={()=>open({action:"Reopened"})}>Reopen clearance</button>:<><button className={styles.primary} disabled={profile.items.some(i=>!i.ready)} onClick={()=>open({action:"Cleared"})}>Confirm inventory clearance</button><button onClick={()=>open({action:"Cancelled"})}>Cancel case</button></>}</div>
 <h3>Return checklist</h3>
 {profile.items.map(item=>{const evidence=returnEvidence(item.row,item.eventId);return <article key={item.id} className={local.item}><div className={local.itemHead}><div><strong>{item.row?.name||"Unavailable asset record"}</strong><small>{item.row?.code||item.id} · {item.condition}</small>{item.row&&<small>Current holder: {holderLabel(item.row,employees)}</small>}</div><span className={item.ready?local.success:local.error}>{item.status}</span></div>
 {evidence&&<p className={styles.muted}>Custody event: {fmt(evidence.at)} · {evidence.actor} · {evidence.reason}</p>}
 {profile.c?.status==="open"&&<div className={styles.actions}>{["Outstanding","Reported missing"].includes(item.status)&&<><button onClick={()=>open({action:"Return",assetId:item.id})}>Verify return</button>{item.status!=="Reported missing"&&<button onClick={()=>open({action:"Reported missing",assetId:item.id})}>Mark missing</button>}</>}{item.status==="Return verification required"&&<button onClick={()=>open({action:"Verified return",assetId:item.id})}>Verify recovery</button>}{item.status==="Returned · condition review"&&<button onClick={()=>open({action:"Resolved condition",assetId:item.id})}>Record resolution</button>}</div>}
 {["Unlinked holder","Grouped / unavailable","Unverified release","Missing record","History needs review"].includes(item.status)&&<p className={styles.muted}>Custodian review required in the inventory register. Clearance remains blocked.</p>}
 </article>;})}
 {!profile.items.length&&<p>No tracked equipment found for this case. Review the register before confirming clearance.</p>}
 </>}
 {profile.c&&<><h3>Clearance history</h3>{[...profile.c.events].reverse().map(e=><article key={e.id} className={local.item}><strong>{e.action}</strong><small>{fmt(e.at)} · {e.actor}</small><p>{e.note}</p>{e.assetId&&<small>Asset: {assets.find(r=>r.id===e.assetId)?.code||e.assetId}</small>}</article>)}</>}
 {cases.filter(c=>c.employeeId===profile.employee.id&&c.id!==profile.c?.id).map(c=><details key={c.id} className={styles.panel}><summary>Prior case {c.id.slice(0,8)} · {c.status} · {fmt(c.startedAt)}</summary>{[...c.events].reverse().map(e=><article key={e.id} className={local.item}><strong>{e.action}</strong><small>{fmt(e.at)} · {e.actor}</small><p>{e.note}</p></article>)}</details>)}
 {message&&<p role="status">{message}</p>}
 </div></Modal>}
 {pending&&profile&&<ActionDialog pending={pending} onClose={()=>setPending(null)} onConfirm={perform}/>}
 </section>;
}
