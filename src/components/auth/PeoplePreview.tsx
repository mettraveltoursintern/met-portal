"use client";
import { useEffect,useState } from "react";
import type { Workspace } from "@/lib/auth-foundation/provider";
import type { PeopleKind,PeopleResult,PeopleRow } from "@/lib/auth-foundation/people";
import styles from "@/components/auth/AuthShell.module.css";
const labels:Record<PeopleKind,string>={employees:"Employees",departments:"Departments",positions:"Positions",assignments:"Position assignments",reporting:"Reporting lines"};
const short=(v:PeopleRow[string])=>typeof v==="string"?v.slice(0,8):"—";
function description(kind:PeopleKind,r:PeopleRow){
 switch(kind){
  case "employees":return r.full_name+" · "+r.employee_code+" · "+r.status;
  case "departments":return r.name+" · "+r.code;
  case "positions":return r.title+" · "+r.code;
  case "assignments":return "Employee "+short(r.employee_id)+" · Position "+short(r.position_id)+" · "+r.starts_on+" to "+(r.ends_on??"open")+(r.is_primary?" · Primary":"");
  case "reporting":return "Assignment "+short(r.subordinate_assignment_id)+" reports to "+short(r.supervisor_assignment_id)+" · "+r.starts_on+" to "+(r.ends_on??"open");
 }
}
export function PeoplePreview({workspaces}:{workspaces:Workspace[]}){
 const [org,setOrg]=useState("");
 const [kind,setKind]=useState<PeopleKind>("employees");
 const [data,setData]=useState<PeopleResult|null>(null);
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const [refresh,setRefresh]=useState(0);
 useEffect(()=>{
  if(!org)return;
  const controller=new AbortController();let active=true;
  async function load(){
   try{
    const query=new URLSearchParams({organization:org,kind});
    const r=await fetch("/api/foundation/people?"+query.toString(),{cache:"no-store",signal:controller.signal});
    if(!active)return;
    if(r.ok){const body=await r.json();if(active)setData(body);}
    else setMessage(r.status===401?"Session expired. Sign in again.":r.status===403?"Workspace not authorized.":"Directory unavailable.");
   }catch{if(active)setMessage("Directory unavailable.")}
   finally{if(active)setBusy(false)}
  }
  void load();return()=>{active=false;controller.abort()};
 },[org,kind,refresh]);
 function change(nextOrg:string,nextKind:PeopleKind){setData(null);setMessage("");setBusy(!!nextOrg);setOrg(nextOrg);setKind(nextKind);setRefresh(n=>n+1)}
 return <section className={styles.form} aria-label="Personnel directory preview">
  <h2>Personnel directory</h2><p className={styles.demoNote}>Read-only, authorized staging records. Employee edits and assignments remain disabled. Contact and confidential personnel details are excluded.</p>
  <label className={styles.label} htmlFor="people-org">Organization</label>
  <select id="people-org" className={styles.input} value={org} onChange={e=>change(e.target.value,kind)}><option value="">Select authorized workspace</option>{workspaces.map(w=><option key={w.organization_id} value={w.organization_id}>{w.display_name}</option>)}</select>
  <label className={styles.label} htmlFor="people-kind">Directory</label>
  <select id="people-kind" className={styles.input} value={kind} onChange={e=>change(org,e.target.value as PeopleKind)}>{Object.entries(labels).map(([k,label])=><option key={k} value={k}>{label}</option>)}</select>
  {org&&<button type="button" className={styles.submitBtn} disabled={busy} onClick={()=>change(org,kind)}>Refresh directory</button>}
  {busy&&<p role="status">Checking authorization…</p>}
  {message&&<p role="alert" className={styles.errorText}>{message}</p>}
  {data&&<>{data.truncated&&<p>Showing first 100 visible records.</p>}{data.rows.length?<ul>{data.rows.map(r=><li key={String(r.id)}>{description(data.kind,r)}</li>)}</ul>:<p>No authorized records returned.</p>}</>}
 </section>
}
