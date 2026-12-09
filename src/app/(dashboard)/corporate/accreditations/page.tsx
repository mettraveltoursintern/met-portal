"use client";
import {useSyncExternalStore} from "react";
import {DemoRegister,SourceLink,opts} from "@/components/data/DemoRegister";
import {field,defaults} from "@/components/data/HrTools";
import {usePermits,manilaDate,permitStatus} from "@/lib/demo/corporate";
import styles from "@/components/data/OperationalDraft.module.css";
// The server snapshot is deterministic. Read the current Manila date only in the browser.
function subscribeDate(notify:()=>void){
 const interval=window.setInterval(notify,60_000);
 window.addEventListener("focus",notify);
 return ()=>{window.clearInterval(interval);window.removeEventListener("focus",notify);};
}
const serverDate=()=>"";
export default function Page(){const [stored,save]=usePermits();const asOf=useSyncExternalStore(subscribeDate,manilaDate,serverDate);const rows=stored.map(x=>({...x,status:x.expiry&&!asOf?"Date pending":permitStatus(x.expiry,asOf)}));const fields=[field("title","Document title",true),field("issuer","Issuing body",true),field("reference","Sample reference number"),field("category","Document category",true),field("issued","Issue date",false,{type:"date"}),field("expiry","Expiry date (leave blank if unknown / not applicable)",false,{type:"date"}),field("custodian","Demo custodian"),field("source","Public sample document URL",false,{type:"url"}),field("notes","Validity / renewal notes",false,{type:"textarea"})];return <DemoRegister allowCards title="Accreditations & Permits" description="Maintain sample documents and monitor validity dates." addLabel="Add Document" rows={rows} save={save} fields={fields} defaults={defaults(fields,{status:""})} filters={[{key:"category",label:"Category"},{key:"status",label:"Validity status",options:opts(["Within validity period","Expiring soon","Expired","No expiry entered"])}]} validate={x=>x.issued&&x.expiry&&x.expiry<x.issued?"Expiry precedes issue date.":undefined} extra={<p className={styles.muted}>{!asOf?"Loading current Manila date. ":""}Expiry indicators use entered dates (as of today, Manila time). Expiring soon means 0–30 days remaining. This is a proposed dashboard warning, not a legal validity determination or scheduled reminder.</p>} columns={[{label:"Document / issuer",render:x=><>{x.title}<small>{x.issuer}</small></>},{label:"Reference / category",render:x=><>{x.reference||"—"}<small>{x.category}</small></>},{label:"Issue / expiry",render:x=>(x.issued||"—")+" / "+(x.expiry||"Not entered")},{label:"Validity",render:x=>x.status},{label:"Custodian / notes",render:x=><>{x.custodian||"Unassigned"}<small>{x.notes}</small></>},{label:"Document",render:x=><SourceLink value={x.source}/>}]} notice="All legacy certificate references and dates are fictional. No actual certificate is verified, uploaded or renewed."/>;}
