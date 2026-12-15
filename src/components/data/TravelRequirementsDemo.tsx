"use client";
import {useState} from "react";
import {Select} from "@/components/ui/Select";
import {StatusBadge} from "./StatusBadge";
import type {DemoRow} from "./DemoRegister";
import {blankCase,blankTraveler,bookingSignature,evaluateTraveler,parseReview,sampleRule,reviewStatus,type TravelCase,type Traveler} from "@/lib/booking-traceability";
import styles from "./OperationalDraft.module.css";
import { DateInput } from "@/components/ui/DateInput";

const options=(values:readonly string[])=>values.map(v=><option key={v} value={v}>{v}</option>);
function Choice({label,value,values,change}:{label:string;value:string;values:readonly string[];change:(v:string)=>void}){
 return <label>{label}<Select value={value} onChange={e=>change(e.target.value)}><option value="">Not specified</option>{options(values)}</Select></label>;
}
export function TravelRequirementsDemo({rows,save}:{rows:DemoRow[];save:(rows:DemoRow[])=>boolean}){
 const [id,setId]=useState("");
 const row=rows.find(r=>r.id===id);
 return <section className={styles.panel}><div className={styles.header}><h2>Travel requirements · demo</h2></div><p className={styles.muted}>Prepare a booking draft, then review anonymous fictional passengers here. No real passport, visa, identity or customer information. Only the fictional rule below can return a demo match; all other contexts require verification.</p><label>Booking document<Select value={id} onChange={e=>setId(e.target.value)}><option value="">Select a saved booking draft</option>{rows.filter(r=>r.status!=="Archived").map(r=><option key={r.id} value={r.id}>{r.reference} · {reviewStatus(r)}</option>)}</Select></label>{row&&row.status!=="Archived"?<Editor key={row.id+bookingSignature(row)} row={row} onSave={v=>save(rows.map(r=>r.id===row.id?{...r,travelReview:v}:r))}/>:<p className={styles.muted}>Choose a non-archived booking draft to start.</p>}</section>;
}
function Editor({row,onSave}:{row:DemoRow;onSave:(value:string)=>boolean}){
 const old=parseReview(row.travelReview);
 const [context,setContext]=useState<TravelCase>(old?.context||blankCase);
 const [travelers,setTravelers]=useState<Traveler[]>(old&&old.signature===bookingSignature(row)?old.travelers:(old?.travelers||[]).map(t=>({...t,reviewed:false})));
 const [message,setMessage]=useState("");
 const editContext=(k:keyof TravelCase,v:string)=>{setContext(c=>({...c,[k]:v}));setTravelers(ts=>ts.map(t=>({...t,reviewed:false})));setMessage("");};
 const editTraveler=(id:string,k:keyof Traveler,v:string|boolean)=>{setTravelers(ts=>ts.map(t=>t.id===id?{...t,[k]:v,...(k==="reviewed"?{}:{reviewed:false})}:t));setMessage("");};
 const preview={...row,travelReview:JSON.stringify({context,travelers,signature:bookingSignature(row)})};
 const rule=sampleRule;
 return <div className={styles.stack}><p className={styles.notice}>Fictional rule {rule.id} v{rule.version}: Demo nationality A / Demo issuer A, ordinary passport, no residency, direct tourism to Demo destination A in 2027; 90 days after departure and sample visa validity covering the trip. Source: fictional training scenario. Not an actual destination policy.</p>{old&&old.signature!==bookingSignature(row)&&<p role="status">Booking details changed. Recheck all passenger values.</p>}<div className={styles.fields}>
 <Choice label="Fictional destination" value={context.destination} values={[rule.destination,"Other / unverified"]} change={v=>editContext("destination",v)}/>
 <Choice label="Transit itinerary" value={context.transit} values={["Direct","Demo transit B","Multiple / unverified"]} change={v=>editContext("transit",v)}/>
 <Choice label="Purpose of travel" value={context.purpose} values={["Tourism","Business","Other / unverified"]} change={v=>editContext("purpose",v)}/>
 <label>Sample arrival<DateInput data-range="start" value={context.arrival} onChange={e=>editContext("arrival",e.target.value)}/></label><label>Sample departure<DateInput data-range="end" value={context.departure} onChange={e=>editContext("departure",e.target.value)}/></label></div>
 <div className={styles.header}><h3>Anonymous passengers ({travelers.length}{row.pax?" / "+row.pax:""})</h3><button type="button" disabled={travelers.length>=50} onClick={()=>{setTravelers(ts=>[...ts,blankTraveler(crypto.randomUUID())]);setMessage("");}}>Add sample passenger</button></div>
 {travelers.map((t,i)=>{const result=evaluateTraveler(context,t);return <section className={styles.panel} key={t.id}><div className={styles.header}><strong>Passenger {i+1}</strong><StatusBadge status={result.status}/><button type="button" onClick={()=>{setTravelers(ts=>ts.filter(x=>x.id!==t.id));setMessage("");}}>Remove</button></div><div className={styles.fields}>
 <Choice label="Fictional nationality" value={t.nationality} values={[rule.nationality,"Other / unverified"]} change={v=>editTraveler(t.id,"nationality",v)}/>
 <Choice label="Fictional passport issuer" value={t.issuer} values={[rule.issuer,"Other / unverified"]} change={v=>editTraveler(t.id,"issuer",v)}/>
 <Choice label="Passport type" value={t.passportType} values={["Ordinary","Diplomatic","Other / unverified"]} change={v=>editTraveler(t.id,"passportType",v)}/>
 <Choice label="Relevant residency" value={t.residency} values={["None","Demo residency B","Other / unverified"]} change={v=>editTraveler(t.id,"residency",v)}/>
 <label>Sample passport expiry<DateInput value={t.passportExpiry} onChange={e=>editTraveler(t.id,"passportExpiry",e.target.value)}/></label>
 <Choice label="Sample visa evidence" value={t.visa} values={["Present","Missing","Unknown"]} change={v=>editTraveler(t.id,"visa",v)}/>
 {t.visa==="Present"&&<><label>Visa valid from<DateInput data-range="start" value={t.visaFrom} onChange={e=>editTraveler(t.id,"visaFrom",e.target.value)}/></label><label>Visa valid until<DateInput data-range="end" value={t.visaUntil} onChange={e=>editTraveler(t.id,"visaUntil",e.target.value)}/></label></>}
 </div><label className={styles.check}><input type="checkbox" checked={t.reviewed} onChange={e=>editTraveler(t.id,"reviewed",e.target.checked)}/>I reviewed these fictional values.</label>{result.reasons.map(r=><p key={r} className={styles.muted}>{r}</p>)}</section>;})}
 <div className={styles.header}><div><strong>Overall sample result: {reviewStatus(preview)}</strong><p className={styles.muted}>Group result requires every passenger and a matching guest count. Sample itinerary dates are entered separately from the draft’s free-text dates; compare them manually. No actual entry clearance; staff must verify official requirements.</p></div><button type="button" className={styles.primary} onClick={()=>setMessage(onSave(preview.travelReview)?"Sample checks saved locally.":"Unable to save sample checks.")}>Save sample checks</button></div><p role="status">{message}</p></div>;
}
