"use client";

import Link from "next/link";
import { useIdentity } from "@/lib/auth/Identity";
import { useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { expenses } from "@/lib/fixtures/expenses";
import styles from "./PresentationModules.module.css";

type Sale={id:string;date:string;client:string;service:string;handler:string;amount:number;status:"Quoted"|"Confirmed"|"Collected"};
type Budget={id:string;period:string;department:string;purpose:string;allocated:number;used:number;status:"Draft"|"For review"|"Approved"};
const salesSeed:Sale[]=[
{id:"DEMO-001",date:"2026-12-01",client:"Example Client A",service:"Tour Packages",handler:"Demo Coordinator A",amount:41225,status:"Confirmed"},
{id:"DEMO-002",date:"2026-12-03",client:"Example School",service:"Educational Tours",handler:"Demo Coordinator B",amount:75000,status:"Quoted"},
{id:"DEMO-003",date:"2026-12-04",client:"Example Client B",service:"Transport",handler:"Demo Coordinator A",amount:8500,status:"Collected"},
{id:"DEMO-004",date:"2026-12-05",client:"Example Company",service:"Accommodation",handler:"Demo Coordinator C",amount:24000,status:"Confirmed"},
];
const budgetSeed:Budget[]=[
{id:"B-DEMO-01",period:"2026-12",department:"Operations",purpose:"Travel operations",allocated:100000,used:42000,status:"Approved"},
{id:"B-DEMO-02",period:"2026-12",department:"Marketing",purpose:"Promotions and events",allocated:50000,used:17500,status:"Approved"},
{id:"B-DEMO-03",period:"2026-12",department:"Administration",purpose:"Office supplies",allocated:25000,used:8000,status:"For review"},
];
const channels=["Tour Packages","Educational Tours","Transport","Accommodation","Ticketing","Other"];
const money=(n:number)=>n.toLocaleString("en-PH",{style:"currency",currency:"PHP",maximumFractionDigits:2});
const newId=(prefix:string)=>prefix+"-"+crypto.randomUUID().slice(0,8);
const eventName="met-presentation-records";
function subscribe(fn:()=>void){window.addEventListener("storage",fn);window.addEventListener(eventName,fn);return()=>{window.removeEventListener("storage",fn);window.removeEventListener(eventName,fn);};}
function useRecords<T>(baseKey:string,seed:T[]){
  const identity=useIdentity();
  const key=baseKey+":"+identity.organizationId+":"+identity.userId;
  const fallback=JSON.stringify(seed);
  const raw=useSyncExternalStore(subscribe,()=>{try{return localStorage.getItem(key)||fallback;}catch{return fallback;}},()=>fallback);
  let rows:T[]=seed;
  try{const data=JSON.parse(raw);if(Array.isArray(data))rows=data as T[];}catch{/* use example rows */}
  const save=(next:T[])=>{try{localStorage.setItem(key,JSON.stringify(next));window.dispatchEvent(new Event(eventName));return true;}catch{return false;}};
  return [rows,save] as const;
}
const useSales=()=>useRecords("met-demo-sales-v1",salesSeed);
const useBudgets=()=>useRecords("met-demo-budgets-v1",budgetSeed);
function Shell({title,description,action,children}:{title:string;description:string;action?:ReactNode;children:ReactNode}){
 return <div className={styles.page}><Breadcrumb/><div className={styles.header}><div><h1>{title}</h1><p>{description}</p></div>{action}</div><div className={styles.notice}>Review prototype · All records and amounts are illustrative. Do not enter confidential information. Changes are local to this browser or session, not shared company records.</div>{children}</div>;
}
function Metrics({items}:{items:{label:string;value:string;note?:string}[]}){
 return <div className={styles.metrics}>{items.map(x=><div className={styles.metric} key={x.label}><p>{x.label}</p><strong>{x.value}</strong>{x.note&&<small>{x.note}</small>}</div>)}</div>;
}
function Field({label,value,onChange,type="text",options}:{label:string;value:string;onChange:(v:string)=>void;type?:string;options?:string[]}){
 return <label className={styles.field}><span>{label}</span>{options?<select value={value} onChange={e=>onChange(e.target.value)}>{options.map(x=><option key={x}>{x}</option>)}</select>:<input type={type} min={type==="number"?0:undefined} step={type==="number"?"0.01":undefined} value={value} onChange={e=>onChange(e.target.value)}/>}</label>;
}
function Tag({value}:{value:string}){return <span className={styles.tag} data-tone={["Approved","Collected","Confirmed","Released"].includes(value)?"good":"neutral"}>{value}</span>;}
function exportCsv(name:string,rows:(string|number)[][]){
 const csv=rows.map(row=>row.map(v=>{let s=String(v);if(typeof v==="string"&&/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}).join(",")).join("\r\n");
 const url=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
const blankSale={date:"",client:"",service:channels[0],handler:"",amount:"",status:"Quoted" as Sale["status"]};
export function SalesDraft(){
 const [rows,save]=useSales();const [query,setQuery]=useState("");const [filter,setFilter]=useState("All statuses");const [edit,setEdit]=useState<string|null>(null);const [form,setForm]=useState(blankSale);const [message,setMessage]=useState("");
 const visible=rows.filter(x=>(filter==="All statuses"||x.status===filter)&&[x.client,x.service,x.handler,x.id].join(" ").toLowerCase().includes(query.toLowerCase()));
 const total=(s:Sale["status"])=>rows.filter(x=>x.status===s).reduce((n,x)=>n+x.amount,0);
 const start=(x?:Sale)=>{setEdit(x?.id||"new");setForm(x?{...x,amount:String(x.amount)}:{...blankSale});setMessage("");};
 function submit(e:FormEvent){e.preventDefault();const n=Number(form.amount);if(!form.date||!form.client.trim()||!form.handler.trim()||!form.amount.trim()||!Number.isFinite(n)||n<=0){setMessage("Enter a date, sample client, handler and positive amount.");return;}const row:Sale={...form,id:edit==="new"?newId("DEMO"):edit!,amount:n};if(save(edit==="new"?[row,...rows]:rows.map(x=>x.id===edit?row:x))){setEdit(null);setMessage("Sample sale saved locally.");}else setMessage("Browser storage unavailable.");}
 return <Shell title="Sales & Handlers" description="Monitor client sales, responsible coordinators and collection status." action={<button className={styles.primary} onClick={()=>start()}>+ Record sale</button>}>
 <Metrics items={[{label:"Quoted pipeline",value:money(total("Quoted")),note:"Not confirmed sales"},{label:"Confirmed, not collected",value:money(total("Confirmed"))},{label:"Collected",value:money(total("Collected"))}]}/>
 {edit&&<form className={styles.panel} onSubmit={submit}><h2>{edit==="new"?"Record sample sale":"Edit sample sale"}</h2><div className={styles.fields}>{(["date","client","handler","amount"] as const).map(k=><Field key={k} label={{date:"Date",client:"Fictional client",handler:"Demo handler",amount:"Amount (PHP)"}[k]} type={k==="date"?"date":k==="amount"?"number":"text"} value={form[k]} onChange={v=>setForm(o=>({...o,[k]:v}))}/>)}<Field label="Service" options={channels} value={form.service} onChange={v=>setForm(o=>({...o,service:v}))}/><Field label="Status" options={["Quoted","Confirmed","Collected"]} value={form.status} onChange={v=>setForm(o=>({...o,status:v as Sale["status"]}))}/></div><div className={styles.actions}><button className={styles.primary} type="submit">Save sample sale</button><button type="button" onClick={()=>setEdit(null)}>Cancel</button></div></form>}
 <p role="status" className={styles.muted}>{message}</p><section className={styles.panel}><div className={styles.header}><h2>Sales register</h2><div className={styles.actions}><Link className={styles.button} href="/quotation-draft">Create quotation</Link><button onClick={()=>exportCsv("demo-sales.csv",[["Reference","Date","Client","Service","Handler","Amount PHP","Status"],...visible.map(x=>[x.id,x.date,x.client,x.service,x.handler,x.amount,x.status])])}>Export CSV</button></div></div><div className={styles.fields}><Field label="Search records" value={query} onChange={setQuery}/><Field label="Status" value={filter} onChange={setFilter} options={["All statuses","Quoted","Confirmed","Collected"]}/></div><div className={styles.tableWrap}><table><thead><tr>{["Reference / date","Client / service","Handler","Amount","Status","Action"].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{visible.map(x=><tr key={x.id}><td><strong>{x.id}</strong><small>{x.date}</small></td><td>{x.client}<small>{x.service}</small></td><td>{x.handler}</td><td>{money(x.amount)}</td><td><Tag value={x.status}/></td><td><button onClick={()=>start(x)}>Edit</button></td></tr>)}</tbody></table>{!visible.length&&<p className={styles.empty}>No matching records.</p>}</div></section>
 </Shell>;
}
const blankBudget={period:"2026-12",department:"",purpose:"",allocated:"",used:"0",status:"Draft" as Budget["status"]};
export function BudgetsDraft(){
 const [rows,save]=useBudgets();const [query,setQuery]=useState("");const [edit,setEdit]=useState<string|null>(null);const [form,setForm]=useState(blankBudget);const [message,setMessage]=useState("");
 const allocated=rows.reduce((n,x)=>n+x.allocated,0),used=rows.reduce((n,x)=>n+x.used,0);
 const visible=rows.filter(x=>[x.department,x.purpose,x.period,x.status].join(" ").toLowerCase().includes(query.toLowerCase()));
 function start(x?:Budget){setEdit(x?.id||"new");setForm(x?{...x,allocated:String(x.allocated),used:String(x.used)}:{...blankBudget});setMessage("");}
 function submit(e:FormEvent){e.preventDefault();const a=Number(form.allocated),u=Number(form.used);if(!form.period||!form.department.trim()||!form.purpose.trim()||!form.allocated.trim()||!form.used.trim()||!Number.isFinite(a)||!Number.isFinite(u)||a<=0||u<0){setMessage("Complete the details with a positive allocation and nonnegative spending.");return;}const row:Budget={...form,id:edit==="new"?newId("B-DEMO"):edit!,allocated:a,used:u};if(save(edit==="new"?[row,...rows]:rows.map(x=>x.id===edit?row:x))){setEdit(null);setMessage("Sample budget saved locally.");}else setMessage("Browser storage unavailable.");}
 return <Shell title="Budgets" description="Plan departmental allocations and compare them with recorded usage." action={<button className={styles.primary} onClick={()=>start()}>+ New budget</button>}><Metrics items={[{label:"Total allocation",value:money(allocated),note:"All sample records, including drafts"},{label:"Recorded utilization",value:money(used)},{label:"Remaining allocation",value:money(allocated-used)}]}/>
 {edit&&<form className={styles.panel} onSubmit={submit}><h2>{edit==="new"?"Create sample budget":"Edit sample budget"}</h2><div className={styles.fields}>{(["period","department","purpose","allocated","used"] as const).map(k=><Field key={k} label={{period:"Budget period",department:"Department",purpose:"Purpose",allocated:"Allocated PHP",used:"Used PHP"}[k]} type={k==="period"?"month":k==="allocated"||k==="used"?"number":"text"} value={form[k]} onChange={v=>setForm(o=>({...o,[k]:v}))}/>)}<Field label="Status (simulation)" value={form.status} options={["Draft","For review","Approved"]} onChange={v=>setForm(o=>({...o,status:v as Budget["status"]}))}/></div><div className={styles.actions}><button className={styles.primary} type="submit">Save sample budget</button><button type="button" onClick={()=>setEdit(null)}>Cancel</button></div></form>}
 <p role="status" className={styles.muted}>{message}</p><section className={styles.panel}><div className={styles.header}><h2>Budget register</h2><button onClick={()=>exportCsv("demo-budgets.csv",[["Period","Department","Purpose","Allocation PHP","Used PHP","Remaining PHP","Status"],...visible.map(x=>[x.period,x.department,x.purpose,x.allocated,x.used,x.allocated-x.used,x.status])])}>Export CSV</button></div><Field label="Search budgets" value={query} onChange={setQuery}/><div className={styles.tableWrap}><table><thead><tr>{["Department / purpose","Period","Allocation","Used / utilization","Remaining","Status","Action"].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{visible.map(x=><tr key={x.id}><td><strong>{x.department}</strong><small>{x.purpose}</small></td><td>{x.period}</td><td>{money(x.allocated)}</td><td>{money(x.used)}<progress max={100} value={Math.min(100,x.used/x.allocated*100)}/><small>{Math.round(x.used/x.allocated*100)}%</small></td><td>{money(x.allocated-x.used)}</td><td><Tag value={x.status}/></td><td><button onClick={()=>start(x)}>Edit</button></td></tr>)}</tbody></table>{!visible.length&&<p className={styles.empty}>No matching budgets.</p>}</div><p className={styles.muted}>Budget balances are simple allocation minus usage, not an accounting ledger. Approval and expense links require MET validation.</p></section></Shell>;
}
const paySeed=[{id:"P-DEMO-01",employee:"Demo Employee A",department:"Operations",gross:22000,deductions:2100,status:"For review"},{id:"P-DEMO-02",employee:"Demo Employee B",department:"Marketing",gross:24000,deductions:2500,status:"Draft"},{id:"P-DEMO-03",employee:"Demo Employee C",department:"Administration",gross:19000,deductions:1900,status:"Released"}];
export function PayrollDraft(){
 const [query,setQuery]=useState("");const [status,setStatus]=useState("All statuses");
 const visible=paySeed.filter(x=>(status==="All statuses"||x.status===status)&&[x.employee,x.department].join(" ").toLowerCase().includes(query.toLowerCase()));
 const gross=paySeed.reduce((n,x)=>n+x.gross,0),deductions=paySeed.reduce((n,x)=>n+x.deductions,0);
 return <Shell title="Payroll" description="Proposed payroll review and release register."><Metrics items={[{label:"Sample gross pay",value:money(gross)},{label:"Sample deductions",value:money(deductions)},{label:"Sample net pay",value:money(gross-deductions)}]}/><section className={styles.panel}><div className={styles.header}><div><h2>Illustrative payroll register</h2><p>December 2026 · Fictional amounts only</p></div><button onClick={()=>exportCsv("demo-payroll.csv",[["Employee","Department","Gross PHP","Deductions PHP","Net PHP","Status"],...visible.map(x=>[x.employee,x.department,x.gross,x.deductions,x.gross-x.deductions,x.status])])}>Export sample CSV</button></div><div className={styles.fields}><Field label="Search employee" value={query} onChange={setQuery}/><Field label="Status" value={status} onChange={setStatus} options={["All statuses","Draft","For review","Released"]}/></div><div className={styles.tableWrap}><table><thead><tr>{["Employee","Department","Gross pay","Deductions","Net pay","Status"].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{visible.map(x=><tr key={x.id}><td>{x.employee}</td><td>{x.department}</td><td>{money(x.gross)}</td><td>{money(x.deductions)}</td><td>{money(x.gross-x.deductions)}</td><td><Tag value={x.status}/></td></tr>)}</tbody></table>{!visible.length&&<p className={styles.empty}>No matching sample employees.</p>}</div><p className={styles.muted}>Read-only example. No salary computation, statutory deductions, payroll release or bank transfer is performed.</p></section></Shell>;
}
export function ReportsDraft(){
 const [sales]=useSales(),[budgets]=useBudgets();const [period,setPeriod]=useState("All periods");
 const periods=["All periods",...Array.from(new Set([...sales.map(x=>x.date.slice(0,7)),...budgets.map(x=>x.period),...expenses.map(x=>x.date.slice(0,7))])).sort().reverse()];
 const selectedSales=sales.filter(x=>period==="All periods"||x.date.startsWith(period));
 const posted=expenses.filter(x=>x.status==="posted"&&(period==="All periods"||x.date.startsWith(period)));
 const selectedBudgets=budgets.filter(x=>period==="All periods"||x.period===period);
 const confirmed=selectedSales.filter(x=>x.status!=="Quoted").reduce((n,x)=>n+x.amount,0),collected=selectedSales.filter(x=>x.status==="Collected").reduce((n,x)=>n+x.amount,0),spending=posted.reduce((n,x)=>n+x.amount,0);
 const byService=channels.map(label=>({label,value:selectedSales.filter(x=>x.service===label&&x.status!=="Quoted").reduce((n,x)=>n+x.amount,0)}));
 const byCategory=Array.from(new Set(posted.map(x=>x.category))).map(label=>({label,value:posted.filter(x=>x.category===label).reduce((n,x)=>n+x.amount,0)}));
 const bars=(items:{label:string;value:number}[])=>items.length?items.map(x=><div className={styles.barRow} key={x.label}><div><span>{x.label}</span><strong>{money(x.value)}</strong></div><div className={styles.barTrack}><span style={{width:(x.value/Math.max(1,...items.map(y=>y.value))*100)+"%"}}/></div></div>):<p className={styles.muted}>No records for this period.</p>;
 return <Shell title="Financial Reports" description="Explore sample sales, expenses and budget summaries." action={<Link className={styles.button} href="/financials/sales">View sales register</Link>}><div className={styles.panel}><Field label="Reporting month" value={period} onChange={setPeriod} options={periods}/></div><Metrics items={[{label:"Confirmed sales incl. collected",value:money(confirmed)},{label:"Collected sales",value:money(collected)},{label:"Posted sample expenses",value:money(spending)}]}/><div className={styles.fields}><section className={styles.panel}><h2>Confirmed sales by service</h2>{bars(byService)}</section><section className={styles.panel}><h2>Posted expenses by category</h2>{bars(byCategory)}</section></div><section className={styles.panel}><h2>Budget summary</h2><Metrics items={[{label:"Allocated",value:money(selectedBudgets.reduce((n,x)=>n+x.allocated,0))},{label:"Used",value:money(selectedBudgets.reduce((n,x)=>n+x.used,0))}]}/><button onClick={()=>exportCsv("demo-report.csv",[["Period","Metric","Amount PHP"],[period,"Confirmed sales",confirmed],[period,"Collected sales",collected],[period,"Posted sample expenses",spending]])}>Export report CSV</button><p className={styles.muted}>Sales and budgets reflect their local demo registers; expenses are existing sample fixtures. This is an operational summary, not an income statement or actual financial report.</p></section></Shell>;
}
const roles=["Executive","Administrator","Sales & Marketing","HR","Finance","Operations"];
const modules=["Corporate records","Quotations","Procurement","HR records","Financials","Settings"];
const actions=["View","Create","Edit","Approve"];
export function SettingsDraft(){
 const [org,setOrg]=useState("MET Travel & Tours");const [role,setRole]=useState(roles[2]);const [matrix,setMatrix]=useState<Record<string,boolean>>({});const [message,setMessage]=useState("");
 return <Shell title="Settings Directory" description="Review proposed organization, user roles and permission controls."><section className={styles.panel}><h2>Organization workspace</h2><div className={styles.fields}><Field label="Demo organization name" value={org} onChange={setOrg}/><div><p className={styles.muted}>Organization-specific branding, accounts and quotation settings are planned for the backend.</p><Link className={styles.button} href="/quotation-draft">Review quotation settings in builder</Link></div></div></section><section className={styles.panel}><h2>Role &amp; permission workshop</h2><p className={styles.muted}>Choose a proposed role and mark the actions MET wants it to have. All boxes start unchecked; this is a discussion tool, not an authorization policy.</p><Field label="Role to configure" value={role} onChange={setRole} options={roles}/><div className={styles.tableWrap}><table><thead><tr><th>Module</th>{actions.map(a=><th key={a}>{a}</th>)}</tr></thead><tbody>{modules.map(m=><tr key={m}><td>{m}</td>{actions.map(a=>{const k=role+"|"+m+"|"+a;return <td key={a}><input type="checkbox" aria-label={role+" "+a+" "+m} checked={!!matrix[k]} onChange={e=>setMatrix(o=>({...o,[k]:e.target.checked}))}/></td>;})}</tr>)}</tbody></table></div><div className={styles.actions}><button onClick={()=>{exportCsv("proposed-role-permissions.csv",[["Organization","Role","Module",...actions],...roles.flatMap(r=>modules.map(m=>[org,r,m,...actions.map(a=>matrix[r+"|"+m+"|"+a]?"Proposed allow":"Not selected")]))]);setMessage("Workshop selections exported. No real permission changes made.");}}>Export workshop selections</button><button onClick={()=>{setMatrix({});setMessage("Workshop selections cleared.");}}>Reset selections</button></div><p role="status" className={styles.muted}>{message}</p></section></Shell>;
}
