"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import {useQuotations,quoteStatuses,emptyQuoteLinks,type QuoteLinks,type SavedQuote,type QuoteStatus,type Quote,type Day,type Service} from "@/lib/demo/quotations";
import {useAccounts} from "@/lib/demo/corporate";
import {useVendors,useRates,useBookings} from "@/lib/demo/sourcing";
import {useSales} from "@/lib/demo/finance";
import {useEstimates,useBookingDocuments} from "@/lib/demo/workflows";
import Link from "next/link";
import {CompactTabs} from "@/components/data/CompactNavigation";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import styles from "./page.module.css";

type Kind = "inclusions" | "exclusions";
type ServiceConfig = { label: string; heading: string; priceLabel: string; itinerary: boolean; flights: boolean; fields: string[] };
const services: Record<Service, ServiceConfig> = {
  tour: { label:"Tour Packages", heading:"Travel Package Quotation", priceLabel:"Price per passenger (PHP)", itinerary:true, flights:true, fields:["Number of passengers", "Accommodation / room arrangement"] },
  education: { label:"Educational Tours", heading:"Educational Tour Quotation", priceLabel:"Price per student (PHP)", itinerary:true, flights:false, fields:["School / institution", "Grade / year level", "Number of students", "Number of accompanying adults", "Learning objectives", "Educational destinations", "Transport arrangement", "Meal arrangement"] },
  transport: { label:"Transport", heading:"Transport Quotation", priceLabel:"Quoted service price (PHP)", itinerary:false, flights:false, fields:["Vehicle type", "Number of vehicles", "Passenger count", "Pickup location", "Drop-off location", "Pickup date and time", "Rental duration", "Driver arrangement"] },
  accommodation: { label:"Accommodation", heading:"Accommodation Quotation", priceLabel:"Quoted accommodation price (PHP)", itinerary:false, flights:false, fields:["Hotel / property", "Room type", "Number of rooms", "Number of guests", "Check-in", "Check-out", "Meal arrangement", "Rate basis (per room / night / stay)"] },
  ticketing: { label:"Ticketing", heading:"Ticketing Quotation", priceLabel:"Price per passenger (PHP)", itinerary:false, flights:true, fields:["Passenger count", "Origin", "Destination", "Departure date", "Return date (if applicable)", "Airline", "Cabin class", "Baggage allowance"] },
};
const isTourLike = (s: Service) => s === "tour" || s === "education";
const demoIdentity = { creator:"Demo employee (authentication pending)", approver:"Rizza Narra", designation:"Head of Business Development, Sales and Marketing" }; // Sample identity only; confirm with MET.
type Preset = Omit<Quote, "client" | "email" | "phone" | "price" | "reference" | "issued" | "dates" | "extra">;
type Library = { inclusions: string[]; exclusions: string[]; itineraries: {name: string; days: Day[]}[]; presets: {name: string; data: Preset}[] };
const sampleDays: Day[] = [
  { route: "Clark to Boracay", activities: "Depart Clark; arrive at Caticlan.\nTransfer by boat to Boracay, hotel check-in and free time at White Beach." },
  { route: "Boracay (B)", activities: "Breakfast.\nIsland hopping: Puka Beach (weather permitting), Balinghai Beach, Coral Garden, Magic Island, Crystal Cove, Crocodile Island and Tambisaan Beach.\nLunch and return to hotel." },
  { route: "Boracay (B)", activities: "Breakfast.\nFree time or optional tour." },
  { route: "Boracay to Clark", activities: "Breakfast, hotel checkout, boat and airport transfers, return flight." },
];
const sampleInclusions = ["Roundtrip airfare based on proposed flights", "Hotel accommodation (twin/double or triple sharing)", "Roundtrip Caticlan airport transfers (SIC)", "Daily hotel breakfast", "Terminal fee", "Environmental fee (PHP 150 additional per foreign passenger)", "Island hopping: shared boat, lunch, life jacket, guide, snorkeling mask and hot Kawa bath"];
const sampleExclusions = ["Personal expenses", "Check-in baggage allowance", "Optional tours", "Driver and guide tips", "Services not stated in inclusions", "Island hopping: snorkeling fee (PHP 100/person), Magic Island (PHP 250/person), Crystal Cove (PHP 300/person)"];
const sample: Preset = {
  title: "All In Boracay", destination: "Boracay", packageType: "All-in package",
  meeting: "Not applicable", coverage: "Hotel + airport transfers + tours + flight ticket + meals",
  days: sampleDays, inclusions: sampleInclusions, exclusions: sampleExclusions,
  flights: [{route:"Clark to Caticlan",time:"0935H–1045H"},{route:"Caticlan to Clark",time:"1630H–1740H"}],
  notes: "Island hopping schedule depends on weather, sea conditions and operator availability.\nRates are subject to change. Seasonal hotel restrictions may apply.",
  terms: "Full non-refundable payment within 3 days after signing the proposal (sample wording; confirm before issue).",
  cancellation: "Non-refundable, non-rebookable (sample policy).",
  validity: "Until further notice (sample policy).",
};
const blank: Quote = { title:"", destination:"", packageType:"", dates:"", client:"", email:"", phone:"", price:"", reference:"", issued:"", meeting:"", coverage:"", days:[], inclusions:[], exclusions:[], flights:[], notes:"", terms:"", cancellation:"", validity:"", extra:{} };
// Fictional examples for demonstrating the other service types; not MET offers or rates.
const demoQuotes: Record<Exclude<Service,"tour">, Partial<Quote>> = {
  education: {title:"Educational day tour (example)",destination:"Clark",packageType:"Day tour",extra:{"School / institution":"Example School","Grade / year level":"Grade 10","Number of students":"30","Number of accompanying adults":"3","Learning objectives":"Observe local heritage and culture","Educational destinations":"Example learning venue","Transport arrangement":"Private coach","Meal arrangement":"Packed lunch"},days:[{route:"School to learning venue",activities:"Depart school, guided learning activity, lunch and return."}],inclusions:["Coach transfers","Guided learning activity","Packed lunch"],exclusions:["Personal expenses"]},
  transport: {title:"Private airport transfer (example)",extra:{"Vehicle type":"Van","Number of vehicles":"1","Passenger count":"6","Pickup location":"Clark airport","Drop-off location":"Example hotel","Pickup date and time":"To be confirmed","Rental duration":"One-way transfer","Driver arrangement":"With driver"},inclusions:["Vehicle and driver"],exclusions:["Additional waiting time"]},
  accommodation: {title:"Hotel stay (example)",extra:{"Hotel / property":"Example Hotel","Room type":"Twin room","Number of rooms":"2","Number of guests":"4","Check-in":"To be confirmed","Check-out":"To be confirmed","Meal arrangement":"Breakfast","Rate basis (per room / night / stay)":"Per room per night"},inclusions:["Room accommodation","Breakfast"],exclusions:["Incidental charges"]},
  ticketing: {title:"Domestic air ticket (example)",extra:{"Passenger count":"2","Origin":"Clark","Destination":"Caticlan","Departure date":"To be confirmed","Return date (if applicable)":"To be confirmed","Airline":"To be confirmed","Cabin class":"Economy","Baggage allowance":"To be confirmed"},flights:[{route:"Clark to Caticlan",time:"To be confirmed"}],inclusions:["Air ticket"],exclusions:["Optional extras"]},
};
const seed: Library = { inclusions:sampleInclusions, exclusions:sampleExclusions, itineraries:[{name:"Boracay 4D3N",days:sampleDays}], presets:[{name:"All In Boracay (sample)",data:sample}] };
const emptyLibrary: Library = {inclusions:[],exclusions:[],itineraries:[],presets:[]};
const libraryKey = (service: Service) => service === "tour" ? "met-quotation-review-library-v1" : "met-quotation-review-library-v1-" + service;
const defaultSnapshot = (service: Service) => JSON.stringify(service === "tour" ? seed : emptyLibrary);
function snapshot(service:Service) { try { return localStorage.getItem(libraryKey(service)) || defaultSnapshot(service); } catch { return defaultSnapshot(service); } }
function subscribe(fn: () => void) {
  window.addEventListener("storage", fn);
  window.addEventListener("met-quotation-library", fn);
  return () => { window.removeEventListener("storage", fn); window.removeEventListener("met-quotation-library", fn); };
}
function readLibrary(value: string, service: Service): Library {
  try { const x = JSON.parse(value) as Library; if (Array.isArray(x.inclusions) && Array.isArray(x.exclusions) && Array.isArray(x.itineraries) && Array.isArray(x.presets)) return x; } catch { /* Invalid local draft data falls back to the sample. */ }
  return service === "tour" ? seed : emptyLibrary;
}
function fromPreset(data: Preset): Quote { return {...structuredClone(blank), ...structuredClone(data), extra:{}}; }
function toPreset(q: Quote): Preset {
  return {title:q.title,destination:q.destination,packageType:q.packageType,meeting:q.meeting,coverage:q.coverage,days:structuredClone(q.days),inclusions:[...q.inclusions],exclusions:[...q.exclusions],flights:structuredClone(q.flights),notes:q.notes,terms:q.terms,cancellation:q.cancellation,validity:q.validity};
}
function Field({label,value,onChange,multi=false}: {label:string;value:string;onChange:(v:string)=>void;multi?:boolean}) {
  return <label className={styles.field}><span>{label}</span>{multi?<textarea rows={3} value={value} onChange={e=>onChange(e.target.value)}/>:<input value={value} onChange={e=>onChange(e.target.value)}/>}</label>;
}
function Days({days,onChange}: {days:Day[];onChange:(d:Day[])=>void}) {
  const move=(i:number,dir:number)=>{const a=[...days]; [a[i],a[i+dir]]=[a[i+dir],a[i]]; onChange(a);};
  return <div className={styles.stack}>{days.map((d,i)=><div className={styles.item} key={i}>
    <div className={styles.line}><strong>Day {i+1}</strong><div className={styles.actions}><button disabled={i===0} onClick={()=>move(i,-1)}>↑</button><button disabled={i===days.length-1} onClick={()=>move(i,1)}>↓</button><button onClick={()=>onChange(days.filter((_,j)=>j!==i))}>Remove</button></div></div>
    <Field label="Route" value={d.route} onChange={v=>onChange(days.map((x,j)=>j===i?{...x,route:v}:x))}/>
    <Field label="Activities (one per line)" value={d.activities} multi onChange={v=>onChange(days.map((x,j)=>j===i?{...x,activities:v}:x))}/>
  </div>)}<button onClick={()=>onChange([...days,{route:"",activities:""}])}>+ Add day</button></div>;
}
export default function QuotationDraftPage() {
  const [service,setService]=useState<Service>("tour");
  const config=services[service];
  const raw=useSyncExternalStore(subscribe,()=>snapshot(service),()=>defaultSnapshot(service));
  const library=readLibrary(raw,service);
  const [tab,setTab]=useState<"builder"|"library"|"history">("builder");
  const [q,setQ]=useState<Quote>(()=>({...fromPreset(sample),dates:"November 15–18, 2026",price:"20612.50"}));
  const [status,setStatus]=useState("");
  const [history,saveHistory]=useQuotations();const [sales]=useSales();const [bookings]=useBookings();const [partnerDocuments]=useBookingDocuments(0);const [visaDocuments]=useBookingDocuments(1);const [vouchers]=useBookingDocuments(2);const linked=(id:string)=>sales.some(x=>x.quotationId===id)||bookings.some(x=>x.quotationId===id)||[...partnerDocuments,...visaDocuments,...vouchers].some(x=>x.quotationId===id);const [accounts]=useAccounts();const [vendors]=useVendors();const [rates]=useRates();const [estimates]=useEstimates();const [links,setLinks]=useState<QuoteLinks>(emptyQuoteLinks);
  const [activeId,setActiveId]=useState<string|null>(null);
  const [quoteStatus,setQuoteStatus]=useState<QuoteStatus>("Draft");
  const [historyQuery,setHistoryQuery]=useState("");
  const [historyFilter,setHistoryFilter]=useState("All statuses");
  const [historyService,setHistoryService]=useState("All types");
  const [newItems,setNewItems]=useState<Record<Kind,string>>({inclusions:"",exclusions:""});
  const [custom,setCustom]=useState<Record<Kind,string>>({inclusions:"",exclusions:""});
  const [itName,setItName]=useState("");
  const [itDays,setItDays]=useState<Day[]>([{route:"",activities:""}]);
  const [editing,setEditing]=useState<number|null>(null);
  const [presetName,setPresetName]=useState("");
  const preview=useRef<HTMLDivElement>(null);
  function resetRecord(){setActiveId(null);setQuoteStatus("Draft");setLinks(emptyQuoteLinks);}
  function saveQuote(){
    if(activeId&&linked(activeId)){setStatus("This quotation has downstream records. Duplicate it to prepare a revised quotation without changing the linked snapshot.");return;}
    if(!q.title.trim()){setStatus("Enter a quotation title before saving.");return;}
    if((links.total.trim()&&(!Number.isFinite(Number(links.total))||Number(links.total)<=0))||(links.directCost.trim()&&(!Number.isFinite(Number(links.directCost))||Number(links.directCost)<0))){setStatus("Enter a positive total selling price and nonnegative direct cost, or leave unknown values blank.");return;}
    const record:SavedQuote={id:activeId||crypto.randomUUID(),service,quote:structuredClone(q),status:quoteStatus,updated:new Date().toISOString(),links:{...links}};
    const next=activeId?history.map(x=>x.id===activeId?record:x):[record,...history];
    if(activeId&&!history.some(x=>x.id===activeId)){setStatus("Saved quotation no longer exists. Start a new quotation or duplicate an existing record.");return;}
    if(saveHistory(next)){setActiveId(record.id);setStatus("Quotation snapshot saved in this browser.");}else setStatus("Browser storage unavailable; quotation not saved.");
  }
  function openQuote(record:SavedQuote,duplicate=false){
    if(!window.confirm("Replace the current editor contents? Unsaved edits will be discarded."))return;
    setService(record.service);setQ({...structuredClone(record.quote),...(duplicate?{reference:"",issued:""}:{})});
    setLinks(duplicate?emptyQuoteLinks:{...emptyQuoteLinks,...record.links});setActiveId(duplicate?null:record.id);setQuoteStatus(duplicate?"Draft":record.status);
    setNewItems({inclusions:"",exclusions:""});setCustom({inclusions:"",exclusions:""});setEditing(null);setItName("");setItDays([{route:"",activities:""}]);setPresetName("");setTab("builder");
    setStatus(duplicate?"Copied to a new unsaved draft. Review dates, rates and client information.":"Saved snapshot opened. Changes will not affect history until saved.");
  }
  function changeService(next:Service) {
    if(next===service)return;
    if(!window.confirm("Switch service? The current unsaved quotation and editor changes will be cleared. Saved libraries will remain."))return;
    resetRecord();setService(next);setQ(structuredClone(blank));setStatus("");setNewItems({inclusions:"",exclusions:""});setCustom({inclusions:"",exclusions:""});setItName("");setItDays([{route:"",activities:""}]);setEditing(null);setPresetName("");
  }
  function loadSample() {
    if(!window.confirm("Replace the current editor contents?"))return;
    resetRecord();setQ(service==="tour"?{...fromPreset(sample),dates:"November 15–18, 2026",price:"20612.50"}:{...structuredClone(blank),...structuredClone(demoQuotes[service])});
    setStatus(service==="tour"?"Loaded the supplied Boracay sample. Verify dates and rates before use.":"Loaded a fictional example for review. No actual MET prices supplied.");
  }
  function persist(next:Library) {
    try { localStorage.setItem(libraryKey(service),JSON.stringify(next));window.dispatchEvent(new Event("met-quotation-library"));setStatus("Library saved in this browser."); }
    catch { setStatus("Browser storage is unavailable. Library change was not saved."); }
  }
  function update<K extends keyof Quote>(k:K,v:Quote[K]) {setQ(old=>({...old,[k]:v}));}
  function addSelection(k:Kind,item:string) {
    const other=k==="inclusions"?"exclusions":"inclusions";
    setQ(old=>({...old,[k]:old[k].includes(item)?old[k]:[...old[k],item],[other]:old[other].filter(x=>x!==item)}));
  }
  function addLibrary(k:Kind) {
    const item=newItems[k].trim();if(!item||library[k].some(x=>x.toLowerCase()===item.toLowerCase()))return;
    persist({...library,[k]:[...library[k],item]});setNewItems(old=>({...old,[k]:""}));
  }
  function saveItinerary() {
    if(!itName.trim()||!itDays.length||itDays.some(d=>!d.route.trim()||!d.activities.trim())) {setStatus("Enter a template name, route and activities for every day.");return;}
    if(library.itineraries.some((x,i)=>i!==editing&&x.name.toLowerCase()===itName.trim().toLowerCase())){setStatus("That itinerary name already exists.");return;}
    const item={name:itName.trim(),days:structuredClone(itDays)};
    persist({...library,itineraries:editing===null?[...library.itineraries,item]:library.itineraries.map((x,i)=>i===editing?item:x)});
    setItName("");setItDays([{route:"",activities:""}]);setEditing(null);
  }
  function printQuote() {
    if(!preview.current)return;
    const win=window.open("","_blank","width=900,height=850");
    if(!win){setStatus("Allow pop-ups to open the print preview.");return;}
    win.opener=null;
    win.document.open();
    win.document.write('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>MET quotation draft</title><style>@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font:11px Arial,sans-serif;color:#222;max-width:190mm;margin:20px auto;overflow-wrap:anywhere}h1{color:#0b918d;font-size:25px;margin:8px 0}h2{font-size:13px;background:#c52666;color:white;padding:5px 8px;break-after:avoid;margin:11px 0 5px}h3{font-size:12px;break-after:avoid}p{white-space:pre-wrap;line-height:1.35;margin:3px 0}ul{padding-left:18px;margin:5px 0}li{margin:2px 0;white-space:pre-wrap}table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{border:1px solid #ddd;padding:5px;vertical-align:top;white-space:pre-wrap}th{background:#f5f5f5;text-align:left}thead{display:table-header-group}tr{break-inside:avoid}button{padding:10px 15px}header{border-bottom:2px solid #0dbab4;padding-bottom:7px}.quote-signatories{display:grid;grid-template-columns:1fr 1fr;gap:16px;break-inside:avoid}.quote-price{background:#fceaf1;padding:8px;break-inside:avoid}.quote-columns{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px}small{color:#555} @media print{body{margin:0;max-width:none}button{display:none}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body><button id="print">Print / Save as PDF</button>'+preview.current.innerHTML+'</body></html>');
    win.document.close();
    win.document.getElementById("print")?.addEventListener("click",()=>win.print());
  }
  const f=(label:string,k:Exclude<keyof Quote,"days"|"flights"|"inclusions"|"exclusions"|"extra">)=> <Field label={label} value={q[k]} onChange={v=>update(k,v)}/>;
  return <div className={styles.page}>
    <Breadcrumb/>
    <div className={styles.line}><div><p className={styles.eyebrow}>REVIEW PROTOTYPE</p><h1>Quotation builder</h1><p className={styles.muted}>Create reusable content, customize a proposal and export a draft PDF.</p></div><button className={styles.primary} disabled={tab!=="builder"} onClick={printQuote}>Print / Save PDF</button></div>
    <div className={styles.notice}>Demonstration only. Use fictional client details. Libraries and quotation snapshots are stored only in this browser; no live rates, authentication, approvals, bank details or shared database. Do not issue these drafts to clients.</div>
    <section className={styles.panel}><h2>Service type</h2><p className={styles.muted}>Select the service to adapt the form, content library and PDF. Fields are proposed for MET review.</p><div className={styles.serviceGrid}>{(Object.keys(services) as Service[]).map(s=><button key={s} aria-pressed={s===service} onClick={()=>changeService(s)}>{services[s].label}</button>)}</div></section>
    <CompactTabs label="Quotation sections" items={[{value:"builder",label:"Create quotation"},{value:"library",label:"Quotation library"},{value:"history",label:"Quotation history",count:history.length}]} value={tab} onChange={v=>setTab(v as typeof tab)}/>
    <p role="status" className={styles.muted}>{status}</p>
    {tab==="history"?<section className={styles.panel}><div className={styles.line}><h2>Quotation monitoring</h2><span className={styles.eyebrow}>LOCAL DEMO</span></div><p className={styles.muted}>Saved snapshots are separate from reusable presets. Statuses are proposed labels only; no quotation is actually sent, accepted or approved by the portal.</p><CompactTabs label="Quotation status" items={["All statuses",...quoteStatuses].map(v=>({value:v,label:v==="All statuses"?"All quotations":v,count:history.filter(x=>(v==="All statuses"||x.status===v)&&(historyService==="All types"||x.service===historyService)&&[x.quote.title,x.quote.client,x.quote.reference].join(" ").toLowerCase().includes(historyQuery.toLowerCase())).length}))} value={historyFilter} onChange={setHistoryFilter}/><div className={styles.two}><Field label="Search title, client or reference" value={historyQuery} onChange={setHistoryQuery}/><label className={styles.field}><span>Form type</span><select value={historyService} onChange={e=>setHistoryService(e.target.value)}><option>All types</option>{(Object.keys(services) as Service[]).map(x=><option key={x} value={x}>{services[x].label}</option>)}</select></label></div>
    {history.filter(x=>(historyFilter==="All statuses"||x.status===historyFilter)&&(historyService==="All types"||x.service===historyService)&&[x.quote.title,x.quote.client,x.quote.reference].join(" ").toLowerCase().includes(historyQuery.toLowerCase())).sort((a,b)=>b.updated.localeCompare(a.updated)).map(x=><div className={styles.item} key={x.id}><div className={styles.line}><div><strong>{x.quote.title}</strong><p className={styles.muted}>{services[x.service].label} · {x.quote.reference||"No reference"} · {x.quote.client||"No client"} · {x.status}</p><small>Saved {new Date(x.updated).toLocaleString()}</small></div><div className={styles.actions}><button onClick={()=>openQuote(x)}>Open / edit</button><button onClick={()=>openQuote(x,true)}>Duplicate</button><button onClick={()=>{if(linked(x.id)){setStatus("Cannot remove a quotation linked to a booking, document or sale.");return;}if(window.confirm("Remove this local quotation snapshot?")){if(saveHistory(history.filter(y=>y.id!==x.id))){if(activeId===x.id)resetRecord();setStatus("Snapshot removed.");}else setStatus("Unable to remove snapshot.");}}}>Remove</button></div></div></div>)}
    {!history.some(x=>(historyFilter==="All statuses"||x.status===historyFilter)&&(historyService==="All types"||x.service===historyService)&&[x.quote.title,x.quote.client,x.quote.reference].join(" ").toLowerCase().includes(historyQuery.toLowerCase()))&&<p className={styles.muted}>No matching saved quotations. Create a quotation and save a snapshot.</p>}</section>:tab==="library"?<div className={styles.stack}>
      <section className={styles.panel}><h2>Reusable inclusions &amp; exclusions · {config.label}</h2><p className={styles.muted}>Add once, select whenever needed. Removing a library entry does not change a draft already using it.</p><div className={styles.two}>{(["inclusions","exclusions"] as const).map(k=><div key={k} className={styles.stack}><h3>{k==="inclusions"?"Inclusions":"Exclusions"}</h3>{library[k].map((x,i)=><div className={styles.line} key={i}><span>{x}</span><button onClick={()=>persist({...library,[k]:library[k].filter((_,j)=>j!==i)})}>Remove</button></div>)}<Field label="New entry" value={newItems[k]} onChange={v=>setNewItems(old=>({...old,[k]:v}))}/><button onClick={()=>addLibrary(k)}>+ Add to library</button></div>)}</div></section>
      {config.itinerary&&<section className={styles.panel}><h2>Itinerary templates</h2>{library.itineraries.map((x,i)=><div className={styles.line} key={i}><span>{x.name} · {x.days.length} days</span><div className={styles.actions}><button onClick={()=>{setEditing(i);setItName(x.name);setItDays(structuredClone(x.days));}}>Edit</button><button onClick={()=>{persist({...library,itineraries:library.itineraries.filter((_,j)=>j!==i)});setEditing(null);setItName("");setItDays([{route:"",activities:""}]);}}>Remove</button></div></div>)}<Field label="Template name" value={itName} onChange={setItName}/><Days days={itDays} onChange={setItDays}/><div className={styles.actions}><button className={styles.primary} onClick={saveItinerary}>{editing===null?"Save new itinerary":"Update itinerary"}</button>{editing!==null&&<button onClick={()=>{setEditing(null);setItName("");setItDays([{route:"",activities:""}]);}}>Cancel edit</button>}</div></section>}
      <section className={styles.panel}><h2>Saved quotation presets</h2><p className={styles.muted}>Save a reusable combination from the builder. Client fields, dates and prices are not saved to presets.</p>{library.presets.map((x,i)=><div className={styles.line} key={i}><span>{x.name}</span><div className={styles.actions}><button onClick={()=>{if(window.confirm("Replace the current editor contents?")){resetRecord();setQ(fromPreset(x.data));setTab("builder");}}}>Use preset</button><button onClick={()=>persist({...library,presets:library.presets.filter((_,j)=>j!==i)})}>Remove</button></div></div>)}</section>
    </div>:<div className={styles.columns}><div className={styles.stack}>
      <section className={styles.panel}><h2>Start quotation</h2><div className={styles.actions}><button onClick={()=>{if(window.confirm("Replace the current editor contents?")){resetRecord();setQ(structuredClone(blank));}}}>Blank quotation</button><button onClick={loadSample}>{service==="tour"?"Load Boracay sample":"Load fictional example"}</button></div><label className={styles.field}><span>Apply a saved preset (replaces current draft)</span><select value="" onChange={e=>{if(e.target.value!==""&&window.confirm("Replace the current editor contents?")){resetRecord();setQ(fromPreset(library.presets[Number(e.target.value)].data));}}}><option value="">Choose preset…</option>{library.presets.map((x,i)=><option key={i} value={i}>{x.name}</option>)}</select></label></section>
      <section className={styles.panel}><h2>Save quotation snapshot</h2><p className={styles.muted}>{activeId?"Editing an existing saved quotation. Linked quotations are locked; duplicate to revise.":"New unsaved quotation."}</p><label className={styles.field}><span>Review status</span><select value={quoteStatus} onChange={e=>setQuoteStatus(e.target.value as QuoteStatus)}>{quoteStatuses.map(x=><option key={x}>{x}</option>)}</select></label><button className={styles.primary} onClick={saveQuote}>{activeId?"Update saved quotation":"Save new quotation"}</button></section>
      <section className={styles.panel}><h2>Client information</h2><label className={styles.field}><span>Copy demo account (optional)</span><select value={links.accountId} onChange={e=>{const a=accounts.find(a=>a.id===e.target.value);setLinks(o=>({...o,accountId:e.target.value}));if(a)setQ(o=>({...o,client:a.name,email:a.email,phone:a.phone}));}}><option value="">Manual client</option>{accounts.filter(a=>a.status==="active"||a.id===links.accountId).map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label><div className={styles.two}>{f("Client name","client")}{f("Email","email")}{f("Contact number","phone")}{f("CRM reference","reference")}{f("Date issued","issued")}</div></section>
      <section className={styles.panel}><h2>{config.label} details</h2><div className={styles.two}>{f(isTourLike(service)?"Tour name":"Quotation title","title")}{isTourLike(service)&&<>{f("Travel dates","dates")}{f("Destination","destination")}{f("Package type / plan","packageType")}{f("Meeting point","meeting")}{f("Tour coverage","coverage")}</>}{config.fields.map(label=><Field key={label} label={label} value={q.extra[label]||""} onChange={v=>update("extra",{...q.extra,[label]:v})}/>)}{f(config.priceLabel,"price")}</div><p className={styles.muted}>Client-facing price remains manual and may be per passenger or another rate basis.</p></section>
      <section className={styles.panel}><h2>Internal costing &amp; references</h2><p className={styles.muted}>Internal only; excluded from PDF and presets. Copy PHP pre-tax package estimates without overwriting the client-facing unit price. Confirm total amounts manually.</p><label className={styles.field}><span>Supplier reference</span><select value={links.vendorId} onChange={e=>setLinks(o=>({...o,vendorId:e.target.value,rateId:""}))}><option value="">Unassigned</option>{vendors.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}</select></label><label className={styles.field}><span>Contracted rate reference (not a total)</span><select value={links.rateId} onChange={e=>{const r=rates.find(r=>r.id===e.target.value);setLinks(o=>({...o,rateId:e.target.value,vendorId:r?.vendorId||o.vendorId}));}}><option value="">Unassigned</option>{rates.map(r=><option key={r.id} value={r.id}>{r.partner} · {r.currency} {r.net} / {r.unit} · {r.start} to {r.end}</option>)}</select></label><label className={styles.field}><span>Copy saved PHP package estimate</span><select value={links.estimateId} onChange={e=>{const estimate=estimates.find(x=>x.id===e.target.value);setLinks(o=>({...o,estimateId:e.target.value,...(estimate?{total:estimate.selling,directCost:estimate.cost,basis:estimate.costingId?"Costing snapshot · pre-tax PHP whole package · "+(estimate.reviewStatus||"Review required"):"Total package estimate (review before use)"}:{})}));}}><option value="">Manual costing</option>{estimates.filter(x=>x.currency==="PHP").map(x=><option key={x.id} value={x.id}>{x.name} · PHP {x.selling}{x.reviewStatus?" · "+x.reviewStatus:""}</option>)}</select></label>{estimates.find(x=>x.id===links.estimateId&&x.costingId)&&<div className={styles.muted}><p>Selected costing snapshot: {estimates.find(x=>x.id===links.estimateId)?.reviewStatus}. Base PHP per passenger: {estimates.find(x=>x.id===links.estimateId)?.perPaxSelling} ({estimates.find(x=>x.id===links.estimateId)?.pax} pax). Does not include tax + service.</p>{(service==="tour"||service==="ticketing")&&<button type="button" onClick={()=>{const e=estimates.find(x=>x.id===links.estimateId&&x.costingId);if(e&&e.perPaxSelling&&Number.isFinite(Number(e.perPaxSelling))&&Number(e.perPaxSelling)>0&&window.confirm("Copy this PRE-TAX PHP per-passenger retail price into the client-facing field? Verify passenger count, inclusions and settlement basis before generating any PDF.")){update("price",e.perPaxSelling);}}}>Copy base retail price per passenger</button>}<p>For transport, accommodation and education forms, enter the appropriate retail rate basis manually.</p></div>}<Link href="/sourcing/cost-calculator">Open Cost &amp; Pricing Calculator</Link><Field label="Total selling price PHP (whole transaction, not per pax)" value={links.total} onChange={v=>setLinks(o=>({...o,total:v}))}/><Field label="Total direct cost PHP (whole transaction)" value={links.directCost} onChange={v=>setLinks(o=>({...o,directCost:v}))}/><Field label="Internal price basis / notes" value={links.basis} onChange={v=>setLinks(o=>({...o,basis:v}))}/><Link href="/operations">Open workflow hub</Link></section>
      {config.itinerary&&<section className={styles.panel}><h2>Itinerary</h2><label className={styles.field}><span>Apply itinerary template (replaces current days)</span><select value="" onChange={e=>{if(e.target.value!=="")update("days",structuredClone(library.itineraries[Number(e.target.value)].days));}}><option value="">Choose template…</option>{library.itineraries.map((x,i)=><option key={i} value={i}>{x.name}</option>)}</select></label><Days days={q.days} onChange={v=>update("days",v)}/></section>}
      {(["inclusions","exclusions"] as const).map(k=><section className={styles.panel} key={k}><h2>{k==="inclusions"?"Package inclusions":"Package exclusions"}</h2><div className={styles.stack}>{Array.from(new Set([...library[k],...q[k]])).map(x=><label className={styles.check} key={x}><input type="checkbox" checked={q[k].includes(x)} onChange={e=>e.target.checked?addSelection(k,x):update(k,q[k].filter(y=>y!==x))}/>{x}</label>)}</div><Field label="Custom entry (this quotation only)" value={custom[k]} onChange={v=>setCustom(old=>({...old,[k]:v}))}/><button disabled={!custom[k].trim()} onClick={()=>{addSelection(k,custom[k].trim());setCustom(old=>({...old,[k]:""}));}}>+ Add custom entry</button></section>)}
      {config.flights&&<section className={styles.panel}><h2>Flight details</h2><p className={styles.muted}>Leave empty for packages without flights.</p>{q.flights.map((x,i)=><div className={styles.item} key={i}><Field label="Route" value={x.route} onChange={v=>update("flights",q.flights.map((y,j)=>i===j?{...y,route:v}:y))}/><Field label="Time" value={x.time} onChange={v=>update("flights",q.flights.map((y,j)=>i===j?{...y,time:v}:y))}/><button onClick={()=>update("flights",q.flights.filter((_,j)=>i!==j))}>Remove flight</button></div>)}<button onClick={()=>update("flights",[...q.flights,{route:"",time:""}])}>+ Add flight</button></section>}
      <section className={styles.panel}><h2>Notes, terms &amp; signatories</h2>{(["notes","terms","cancellation","validity"] as const).map(k=><Field key={k} label={{notes:"Special notes",terms:"Payment terms",cancellation:"Cancellation policy",validity:"Offer validity"}[k]} value={q[k]} multi onChange={v=>update(k,v)}/>)}<div className={styles.two}><div className={styles.identity}><strong>Created by · automatic (demo)</strong><p>{demoIdentity.creator}</p></div><div className={styles.identity}><strong>Approved by · locked (sample)</strong><p>{demoIdentity.approver}</p><small>{demoIdentity.designation}</small></div></div><p className={styles.muted}>The actual creator will be retrieved from the signed-in account. The sample approver is pending confirmation. Displaying the name is not approval.</p></section>
      <section className={styles.panel}><h2>Save reusable preset</h2><Field label="Preset name" value={presetName} onChange={setPresetName}/><button disabled={!presetName.trim()||!q.title.trim()} onClick={()=>{if(library.presets.some(x=>x.name.toLowerCase()===presetName.trim().toLowerCase())){setStatus("Preset name already exists.");return;}persist({...library,presets:[...library.presets,{name:presetName.trim(),data:toPreset(q)}]});setPresetName("");}}>Save as preset</button><p className={styles.muted}>Only reusable content is saved. Service-specific fields are cleared to avoid carrying over passenger, school, hotel or transport details. Do not enter client information in reusable text.</p></section>
    </div><aside className={styles.previewPanel}><div className={styles.line}><h2>Live PDF preview</h2><span className={styles.eyebrow}>DRAFT</span></div><div className={styles.paper} ref={preview}><QuotePreview q={q} service={service}/></div></aside></div>}
  </div>;
}
function QuotePreview({q,service}:{q:Quote;service:Service}) {
  const config=services[service];
  const detail=(label:string,v:string)=>v.trim()?<p><strong>{label}:</strong> {v}</p>:null;
  const price=q.price.trim()&&Number.isFinite(Number(q.price))&&Number(q.price)>=0?Number(q.price).toLocaleString("en-PH",{style:"currency",currency:"PHP"}):"Not set";
  return <article><header><strong>MET TRAVEL &amp; TOURS</strong><h1>{config.heading}</h1><small>REVIEW DRAFT · Not for client issuance</small></header>
    {detail("Date issued",q.issued)}{detail("CRM reference",q.reference)}
    <h2>Client information</h2>{detail("Client name",q.client)}{detail("Email",q.email)}{detail("Contact",q.phone)}
    <h2>{config.label} details</h2>{detail(isTourLike(service)?"Tour name":"Quotation title",q.title)}<div className="quote-columns">{isTourLike(service)&&<>{detail("Destination",q.destination)}{detail("Tour dates",q.dates)}{detail("Itinerary length",q.days.length?q.days.length+" days":"")}{detail("Package type",q.packageType)}{detail("Meeting point",q.meeting)}{detail("Tour coverage",q.coverage)}</>}{config.fields.filter(label=>q.extra[label]?.trim()).map(label=><div key={label}>{detail(label,q.extra[label])}</div>)}</div><div className="quote-price">{detail(config.priceLabel,price)}</div>
    {!!q.inclusions.length&&<><h2>Package inclusions</h2><ul>{q.inclusions.map((x,i)=><li key={i}>{x}</li>)}</ul></>}
    {!!q.exclusions.length&&<><h2>Exclusions</h2><ul>{q.exclusions.map((x,i)=><li key={i}>{x}</li>)}</ul></>}
    {config.itinerary&&!!q.days.length&&<><h2>Itinerary</h2><table><thead><tr><th style={{width:"16%"}}>Day</th><th style={{width:"27%"}}>Route</th><th>Activities</th></tr></thead><tbody>{q.days.map((d,i)=><tr key={i}><td>Day {i+1}</td><td>{d.route}</td><td>{d.activities}</td></tr>)}</tbody></table></>}
    {config.flights&&!!q.flights.length&&<><h2>Flight details</h2><table><thead><tr><th>Route</th><th>Time</th></tr></thead><tbody>{q.flights.map((x,i)=><tr key={i}><td>{x.route}</td><td>{x.time}</td></tr>)}</tbody></table></>}
    {q.notes.trim()&&<><h2>Notes</h2><p>{q.notes}</p></>}
    {(q.terms.trim()||q.cancellation.trim()||q.validity.trim())&&<><h2>Payment terms &amp; conditions</h2>{detail("Payment",q.terms)}{detail("Cancellation",q.cancellation)}{detail("Validity",q.validity)}</>}
    <h2>Signatories</h2><div className="quote-signatories"><div><strong>Created by</strong><p>{demoIdentity.creator}</p></div><div><strong>Approved by (designated, unconfirmed)</strong><p>{demoIdentity.approver}</p><small>{demoIdentity.designation}</small></div></div><p>Client conformity: ____________________</p><small>Signature / date · Prototype only. No approval recorded.</small>
  </article>;
}
