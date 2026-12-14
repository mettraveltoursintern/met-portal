"use client";
import { useEffect,useState } from "react";
import type { Workspace } from "@/lib/auth-foundation/provider";
import type { MembershipDirectory } from "@/lib/auth-foundation/memberships";
import styles from "@/components/auth/AuthShell.module.css";
export function MembershipPreview({workspaces}:{workspaces:Workspace[]}){
 const [org,setOrg]=useState("");
 const [data,setData]=useState<MembershipDirectory|null>(null);
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const [refresh,setRefresh]=useState(0);
 useEffect(()=>{
   if(!org)return;
   const controller=new AbortController();
   let active=true;
   async function load(){
     try {
       const r=await fetch("/api/foundation/memberships?organization="+encodeURIComponent(org),{cache:"no-store",signal:controller.signal});
       if(!active)return;
       if(r.ok){const body=await r.json();if(active)setData(body);}
       else setMessage(r.status===403?"Membership administration is not authorized for this session. MFA and organization permissions are required.":r.status===401?"Session expired. Sign in again.":"Directory unavailable.");
     }catch{if(active)setMessage("Directory unavailable.");}
     finally{if(active)setBusy(false);}
   }
   void load();return()=>{active=false;controller.abort()};
 },[org,refresh]);
 function open(value:string){setOrg(value);setData(null);setMessage("");setBusy(!!value);setRefresh(v=>v+1);}
 return <section className={styles.form} aria-label="Membership administration preview">
   <h2>Membership administration</h2>
   <p className={styles.demoNote}>Read-only staging preview. Invitation delivery and membership changes are not enabled.</p>
   <label className={styles.label} htmlFor="membership-org">Organization</label>
   <select id="membership-org" className={styles.input} value={org} onChange={e=>open(e.target.value)}>
     <option value="">Select authorized workspace</option>
     {workspaces.map(w=><option key={w.organization_id} value={w.organization_id}>{w.display_name}</option>)}
   </select>
   {org&&<button type="button" className={styles.submitBtn} disabled={busy} onClick={()=>open(org)}>Refresh directory</button>}
   {busy&&<p role="status">Checking authorization…</p>}
   {message&&<p role="alert" className={styles.errorText}>{message}</p>}
   {data&&<>
     {data.truncated&&<p>Showing first 100 records in each authorized list.</p>}
     {data.canManage&&<><h3>Memberships</h3>{data.members.length===0?<p>No memberships returned.</p>:<ul>{data.members.map(m=><li key={m.id}>Membership {m.id.slice(0,8)} · {m.status} · {m.employee_id?"Employee linked":"No employee linked"}</li>)}</ul>}</>}
     {data.canInvite&&<><h3>Invitations</h3>{data.invitations.length===0?<p>No invitations returned.</p>:<ul>{data.invitations.map(i=><li key={i.id}>{i.email} · {i.status} · expires {new Date(i.expires_at).toLocaleString("en-PH",{timeZone:"Asia/Manila"})}</li>)}</ul>}</>}
   </>}
 </section>
}
