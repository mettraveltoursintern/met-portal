"use client";

import {Toolbar} from "@/components/data/Toolbar";
import {useFocusRecord} from "@/lib/focus";
import {logRecordView,recordActivity} from "@/lib/activity-log";
import {confirmDialog} from "@/components/ui/confirm";
import {Select} from "@/components/ui/Select";
import {Download} from "lucide-react";
import { useRef, useState, useSyncExternalStore } from "react";
import {useQuotations,quoteStatuses,emptyQuoteLinks,type QuoteLinks,type SavedQuote,type QuoteStatus,type Quote,type Day,type Service} from "@/lib/demo/quotations";
import {useAccounts,useCompanyProfile,useHq,manilaDate} from "@/lib/demo/corporate";
import metLogo from "@/assets/met-logo-transparent.png";
import {useVendors,useRates,useBookings} from "@/lib/demo/sourcing";
import {useSales} from "@/lib/demo/finance";
import {useEstimates,useBookingDocuments} from "@/lib/demo/workflows";
import Link from "next/link";
import {CompactTabs} from "@/components/data/CompactNavigation";
import styles from "./page.module.css";
import {emptyData,schemaFor,reusableData,serviceErrors,money,type ServiceData} from "@/lib/quotation-schema";
import {ServiceEditor,ServicePreview,ServiceLibrary,currencyOf} from "./ServiceEditor";
import {ReferenceImages,ReferencePreview,useReferenceSources} from "./ReferenceImages";
import {emptyGallery,MAX_IMAGES,optimizeImage,storeImage,printableImages,type ReferenceGallery} from "@/lib/quotation-images";
import { DateInput } from "@/components/ui/DateInput";
import { defaultPlaceholder } from "@/lib/placeholders";

type Kind = "inclusions" | "exclusions";
type ServiceConfig = { label: string; heading: string; priceLabel: string; itinerary: boolean; flights: boolean; fields: string[] };
const services: Record<Service, ServiceConfig> = {
  tour: { label:"Tour Packages", heading:"Travel Package Quotation", priceLabel:"Price per passenger (PHP)", itinerary:true, flights:true, fields:["Number of passengers", "Accommodation / room arrangement"] },
  education: { label:"Educational Tours", heading:"Educational Tour Quotation", priceLabel:"Price per student (PHP)", itinerary:true, flights:false, fields:["School / institution", "Grade / year level", "Number of students", "Number of accompanying adults", "Learning objectives", "Educational destinations", "Transport arrangement", "Meal arrangement"] },
  transport: { label:"Vehicle Rental", heading:"Bus & Car Rental Quotation", priceLabel:"Quoted service rate", itinerary:false, flights:false, fields:["Vehicle type", "Number of vehicles", "Passenger count", "Pickup location", "Drop-off location", "Pickup date and time", "Rental duration", "Driver arrangement"] },
  accommodation: { label:"Accommodation", heading:"Accommodation Quotation", priceLabel:"Quoted accommodation price (PHP)", itinerary:false, flights:false, fields:["Hotel / property", "Room type", "Number of rooms", "Number of guests", "Check-in", "Check-out", "Meal arrangement", "Rate basis (per room / night / stay)"] },
  ticketing: { label:"Air Ticketing", heading:"Air Tickets Quotation", priceLabel:"Legacy price per passenger (PHP)", itinerary:false, flights:false, fields:["Passenger count", "Origin", "Destination", "Departure date", "Return date (if applicable)", "Airline", "Cabin class", "Baggage allowance"] },
  insurance:{label:"Travel Insurance",heading:"Travel Insurance",priceLabel:"Premium per passenger",itinerary:false,flights:false,fields:[]},
  immigration:{label:"Visa & Immigration",heading:"Immigration Assistance Quotation",priceLabel:"Price per applicant",itinerary:false,flights:false,fields:[]},
  voucher:{label:"Flight Confirmation Voucher",heading:"Confirmation Voucher",priceLabel:"",itinerary:false,flights:false,fields:[]},
};
const isTourLike = (s: Service) => s === "tour" || s === "education";
const demoIdentity = { creator:"Demo employee (authentication pending)" };
type Preset = Omit<Quote, "client" | "email" | "phone" | "price" | "reference" | "issued" | "dates" | "extra" | "referenceGallery">;
type Library = { inclusions: string[]; exclusions: string[]; itineraries: {name: string; days: Day[]}[]; presets: {name: string; data: Preset}[]; servicePresets?:{name:string;data:ServiceData}[] };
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
  transport:{title:"Private airport shuttle (example)",price:"150",serviceData:{values:{currency:"PHP",description:"Exclusive pickup and drop-off",destination:"Example boarding house – airport",duration:"Non-routine, per advice",basis:"Per pax / batch or shift",pax:"20",company:"Example Company"},groups:{vehicles:[{id:"demo-van",values:{type:"Sample shuttle",capacity:"20",route:"Boarding house – airport",driver:"TBA"},groups:{}}],shifts:[{id:"demo-shift",values:{shift:"Morning shift",hours:"06:00–14:00",out:"05:00",return:"14:30"},groups:{}}]}}},
  accommodation: {title:"Hotel stay (example)",extra:{"Hotel / property":"Example Hotel","Room type":"Twin room","Number of rooms":"2","Number of guests":"4","Check-in":"To be confirmed","Check-out":"To be confirmed","Meal arrangement":"Breakfast","Rate basis (per room / night / stay)":"Per room per night"},inclusions:["Room accommodation","Breakfast"],exclusions:["Incidental charges"]},
  insurance:{title:"Travel insurance (example)",destination:"Cebu",packageType:"Insurance only",serviceData:{values:{currency:"PHP",pax:"2"},groups:{plans:[{id:"demo-plan",values:{name:"Sample domestic plan",coverage:"Single trip",premium:"264"},groups:{benefitGroups:[{id:"demo-medical",values:{name:"Medical benefits"},groups:{benefits:[{id:"demo-benefit",values:{name:"Emergency medical treatment",limit:"Sample limit, confirm provider terms"},groups:{}}]}}]}}]}}},
  immigration:{title:"Sample visa assistance",serviceData:{values:{currency:"PHP",company:"Example Company"},groups:{applicants:[{id:"demo-applicant",values:{name:"Sample Applicant",nationality:"Singaporean"},groups:{}}],visaServices:[{id:"demo-visa",values:{description:"9G visa and AEP assistance",processing:"Estimate only",rate:"250000"},groups:{}}],payments:[{id:"demo-deposit",values:{name:"Down payment",percent:"70",due:"Upon confirmation"},groups:{}},{id:"demo-balance",values:{name:"Balance",percent:"30",due:"Prior to delivery"},groups:{}}]}}},
  voucher:{title:"Sample flight confirmation",packageType:"Flight ticket only",serviceData:{values:{airline:"Sample Airline",route:"CEB–CRK"},groups:{bookings:[{id:"demo-booking",values:{reference:"DEMO01"},groups:{legs:[{id:"demo-flight",values:{origin:"CEB",destination:"CRK",airline:"Sample Airline",flightNo:"XX 123",etd:"07:25",eta:"08:50"},groups:{}}]}}]}}},
  ticketing:{title:"Sample round-trip flights",serviceData:{values:{currency:"USD",pax:"4"},groups:{fares:[{id:"demo-fare-1",values:{name:"Economy Basic",cabin:"Economy",rate:"6200.04",outIn:"Sample mileage benefit",outEx:"Checked baggage not included",retIn:"Sample mileage benefit"},groups:{legs:[{id:"demo-out",values:{direction:"Outbound",origin:"MNL",destination:"LHR",etd:"05:45",eta:"18:10",cabin:"Economy"},groups:{}},{id:"demo-return",values:{direction:"Return",origin:"LHR",destination:"MNL",etd:"20:55",eta:"21:55",cabin:"Economy"},groups:{}}]}},{id:"demo-fare-2",values:{name:"Economy Value",cabin:"Economy",rate:"6398.40",outIn:"Sample checked baggage allowance",retIn:"Sample checked baggage allowance"},groups:{}}]}}},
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
function toPreset(q: Quote,service:Service): Preset {
  return {title:q.title,destination:q.destination,packageType:q.packageType,meeting:q.meeting,coverage:q.coverage,days:q.days.map(({route,activities})=>({route,activities})),inclusions:[...q.inclusions],exclusions:[...q.exclusions],flights:q.flights.map(({route,time,origin,destination})=>({route,time,origin,destination})),notes:q.notes,terms:q.terms,cancellation:q.cancellation,validity:q.validity,serviceData:reusableData(q.serviceData,schemaFor(service))};
}
function Field({label,value,onChange,multi=false,placeholder,type="text"}: {label:string;value:string;onChange:(v:string)=>void;multi?:boolean;placeholder?:string;type?:string}) {
  return <label className={styles.field}><span>{label}</span>{multi?<textarea rows={3} placeholder={placeholder||defaultPlaceholder(multi?"textarea":type,label)} value={value} onChange={e=>onChange(e.target.value)}/>:type==="date"?<DateInput placeholder={placeholder} value={value} onChange={e=>onChange(e.target.value)}/>:<input type={type} placeholder={placeholder||defaultPlaceholder(type,label)} value={value} onChange={e=>onChange(e.target.value)}/>}</label>;
}
function Days({days,onChange}: {days:Day[];onChange:(d:Day[])=>void}) {
  const move=(i:number,dir:number)=>{const a=[...days]; [a[i],a[i+dir]]=[a[i+dir],a[i]]; onChange(a);};
  return <div className={styles.stack}>{days.map((d,i)=><div className={styles.item} key={i}>
    <div className={styles.line}><strong>Day {i+1}</strong><div className={styles.actions}><button disabled={i===0} onClick={()=>move(i,-1)}>↑</button><button disabled={i===days.length-1} onClick={()=>move(i,1)}>↓</button><button onClick={()=>onChange(days.filter((_,j)=>j!==i))}>Remove</button></div></div>
    <Field label="Date (optional; excluded from itinerary presets)" type="date" value={d.date||""} onChange={v=>onChange(days.map((x,j)=>j===i?{...x,date:v}:x))}/><Field label="Route" value={d.route} onChange={v=>onChange(days.map((x,j)=>j===i?{...x,route:v}:x))}/>
    <Field label="Activities (one per line)" value={d.activities} multi onChange={v=>onChange(days.map((x,j)=>j===i?{...x,activities:v}:x))}/>
  </div>)}<button onClick={()=>onChange([...days,{route:"",activities:""}])}>+ Add day</button></div>;
}
export default function QuotationDraftPage() {
  const [service,setService]=useState<Service>("tour");
  const config=services[service];
  const schema=schemaFor(service);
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
  const gallery=q.referenceGallery||emptyGallery;
  const sources=useReferenceSources(gallery.images);
  const [imageBusy,setImageBusy]=useState(false);
  const [imageMessage,setImageMessage]=useState("");
  const uploadRun=useRef({epoch:0,busy:false});
  const includedImages=printableImages(gallery);
  const imagesReady=!includedImages.length||(sources.ready&&includedImages.every(x=>!!sources.urls[x.id]));
  function cancelImageUpload(){uploadRun.current={epoch:uploadRun.current.epoch+1,busy:false};setImageBusy(false);setImageMessage("");}
  async function uploadImages(files:File[]){
    if(!files.length||uploadRun.current.busy)return;
    const room=MAX_IMAGES-gallery.images.length;
    if(room<=0){setImageMessage("Maximum of "+MAX_IMAGES+" reference images per quotation.");return;}
    const epoch=uploadRun.current.epoch;
    uploadRun.current.busy=true;setImageBusy(true);setImageMessage("Optimizing and storing images locally…");
    let added=0;const errors:string[]=[];
    if(files.length>room)errors.push("Only "+room+" image(s) fit within the "+MAX_IMAGES+" image limit.");
    try{
      for(const file of files.slice(0,room)){
        if(uploadRun.current.epoch!==epoch)break;
        try{
          const result=await optimizeImage(file);
          if(uploadRun.current.epoch!==epoch)break;
          const id=crypto.randomUUID();await storeImage(id,result.blob);
          if(uploadRun.current.epoch!==epoch)break;
          const image={id,title:"",caption:"",included:true,name:file.name,bytes:result.blob.size,width:result.width,height:result.height};
          setQ(old=>{const g=old.referenceGallery||emptyGallery;return {...old,referenceGallery:{...g,images:[...g.images,image]}};});added++;
        }catch(error){errors.push(file.name+": "+(error instanceof Error?error.message:"Unable to store image."));}
      }
    }finally{
      if(uploadRun.current.epoch===epoch){uploadRun.current.busy=false;setImageBusy(false);setImageMessage([added?added+" image(s) added.":"No images added.",...errors].join(" "));}
    }
  }
  const data=q.serviceData||emptyData();
  const [profile]=useCompanyProfile();const [hq]=useHq();
  const company={name:profile[0]?.name||"MET Travel & Tours",tagline:profile[0]?.tagline||"Expertly Planned. Seamlessly Met.",address:hq[0]?.address||"",phone:hq[0]?.phones||"",email:hq[0]?.emails||"",website:"www.metholiday.ph"};
  const isVoucher=service==="voucher";
  const optionPricing=service==="ticketing"||service==="insurance"||service==="immigration";
  const hasFares=!!data.groups.fares?.length;
  const legacyFields=(service==="tour"||service==="transport"||service==="ticketing")?config.fields.filter(k=>q.extra[k]?.trim()):config.fields;
  const updateData=(value:ServiceData)=>update("serviceData",value);
  const referenceLabel=service==="voucher"?"Confirmation number":(["tour","education","ticketing"].includes(service)?"CRM reference number":"Quotation number");
  function resetRecord(){cancelImageUpload();setActiveId(null);setQuoteStatus("Draft");setLinks(emptyQuoteLinks);}
  function saveQuote(){
    if(uploadRun.current.busy){setStatus("Finish adding images before saving the quotation.");return;}
    if(activeId&&linked(activeId)){setStatus("This quotation has downstream records. Duplicate it to prepare a revised quotation without changing the linked snapshot.");return;}
    if(!q.title.trim()){setStatus("Enter a document title before saving.");return;}
    const errors=serviceErrors(data,schema);if(errors.length){setStatus(errors.join(" · "));return;}
    if(!isVoucher&&((links.total.trim()&&(!Number.isFinite(Number(links.total))||Number(links.total)<=0))||(links.directCost.trim()&&(!Number.isFinite(Number(links.directCost))||Number(links.directCost)<0)))){setStatus("Enter a positive total selling price and nonnegative direct cost, or leave unknown values blank.");return;}
    const record:SavedQuote={id:activeId||crypto.randomUUID(),service,quote:structuredClone(q),status:isVoucher?"Draft":quoteStatus,updated:new Date().toISOString(),links:isVoucher?emptyQuoteLinks:{...links}};
    const next=activeId?history.map(x=>x.id===activeId?record:x):[record,...history];
    if(activeId&&!history.some(x=>x.id===activeId)){setStatus("Saved quotation no longer exists. Start a new quotation or duplicate an existing record.");return;}
    if(saveHistory(next)){setActiveId(record.id);setStatus("Quotation snapshot saved in this browser.");}else setStatus("Browser storage unavailable; quotation not saved.");
  }
  useFocusRecord(id=>history.some(x=>x.id===id),id=>{void openQuote(history.find(x=>x.id===id)!);});
  async function openQuote(record:SavedQuote,duplicate=false){
    if(!await confirmDialog("Replace the current editor contents? Unsaved edits will be discarded."))return;
    logRecordView("Quotations",record.id);cancelImageUpload();setService(record.service);setQ({...structuredClone(record.quote),...(duplicate?{reference:"",issued:""}:{})});
    setLinks(duplicate?emptyQuoteLinks:{...emptyQuoteLinks,...record.links});setActiveId(duplicate?null:record.id);setQuoteStatus(duplicate?"Draft":record.status);
    setNewItems({inclusions:"",exclusions:""});setCustom({inclusions:"",exclusions:""});setEditing(null);setItName("");setItDays([{route:"",activities:""}]);setPresetName("");setTab("builder");
    setStatus(duplicate?"Copied to a new unsaved draft. Review dates, rates and client information.":"Saved snapshot opened. Changes will not affect history until saved.");
  }
  async function changeService(next:Service) {
    if(next===service)return;
    if(!await confirmDialog("Switch service? The current unsaved quotation and editor changes will be cleared. Saved libraries will remain."))return;
    resetRecord();setService(next);setQ(structuredClone(blank));setStatus("");setNewItems({inclusions:"",exclusions:""});setCustom({inclusions:"",exclusions:""});setItName("");setItDays([{route:"",activities:""}]);setEditing(null);setPresetName("");
  }
  async function loadSample() {
    if(!await confirmDialog("Replace the current editor contents?"))return;
    resetRecord();setQ(service==="tour"?{...fromPreset(sample),dates:"November 15–18, 2026",price:"20612.50"}:{...structuredClone(blank),...structuredClone(demoQuotes[service])});
    setStatus(service==="tour"?"Loaded the supplied Boracay sample. Verify dates and rates before use.":"Loaded a fictional example for review. No actual MET prices supplied.");
  }
  function persist(next:Library):boolean {
    try { localStorage.setItem(libraryKey(service),JSON.stringify(next));window.dispatchEvent(new Event("met-quotation-library"));setStatus("Library saved in this browser.");return true; }
    catch { setStatus("Browser storage is unavailable. Library change was not saved.");return false; }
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
    const item={name:itName.trim(),days:itDays.map(({route,activities})=>({route,activities}))};
    persist({...library,itineraries:editing===null?[...library.itineraries,item]:library.itineraries.map((x,i)=>i===editing?item:x)});
    setItName("");setItDays([{route:"",activities:""}]);setEditing(null);
  }
  function printQuote() {
    if(!preview.current)return;
    if(uploadRun.current.busy||!imagesReady){setStatus("Wait for included reference images to load, or exclude unavailable images before exporting.");return;}
    const errors=serviceErrors(data,schema);if(errors.length){setStatus(errors.join(" · "));return;}
    const win=window.open("","_blank","width=900,height=850");
    if(!win){setStatus("Allow pop-ups to open the print preview.");return;}
    win.opener=null;
    win.document.open();
    win.document.write('<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="'+window.location.origin+'/"><title>MET quotation draft</title><style>@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font:11px Arial,sans-serif;color:#222;max-width:190mm;margin:20px auto;overflow-wrap:anywhere}h1{color:#0dbab4;font-size:25px;margin:8px 0}h2{font-size:13px;background:#ed3c82;color:white;padding:5px 8px;break-after:avoid;margin:11px 0 5px}h3{font-size:12px;break-after:avoid}p{white-space:pre-wrap;line-height:1.35;margin:3px 0}ul{padding-left:18px;margin:5px 0}li{margin:2px 0;white-space:pre-wrap}table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{border:1px solid #ddd;padding:5px;vertical-align:top;white-space:pre-wrap}th{background:#f5f5f5;text-align:left}thead{display:table-header-group}tr{break-inside:avoid}button{padding:10px 15px}header{border-bottom:2px solid #0dbab4;padding-bottom:7px}.quote-signatories{display:grid;grid-template-columns:1fr 1fr;gap:16px;break-inside:avoid}.quote-price{background:rgba(237, 60, 130, 0.1);padding:8px;break-inside:avoid}.quote-columns{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px}small{color:#555}.quote-cover{border:2px solid #0dbab4;padding:25mm 12mm;min-height:235mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:12px;break-after:page}.quote-cover h1{font-size:32px}img{max-width:100%;object-fit:contain}.quote-reference-row{break-inside:avoid;margin-top:10px}.quote-reference-full{break-before:page}.quote-reference-grid{display:grid;grid-template-columns:1fr;gap:10px}.quote-reference-two .quote-reference-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.quote-reference-grid figure{margin:0;min-width:0;break-inside:avoid}.quote-reference-grid img{display:block;width:100%;max-height:175mm;object-fit:contain}.quote-reference-two img{max-height:95mm}.quote-reference-grid figcaption{margin-top:5px;overflow-wrap:anywhere}.quote-reference-grid figcaption p{white-space:pre-wrap} @media print{body{margin:0;max-width:none}button,#print-status{display:none}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body><button id="print" disabled>Loading document images…</button><p id="print-status" style="font-size:12px"></p>'+preview.current.innerHTML+'</body></html>');
    win.document.close();
    const button=win.document.getElementById("print") as HTMLButtonElement|null;
    const printStatus=win.document.getElementById("print-status");
    if(button){
      button.addEventListener("click",()=>{recordActivity({action:"Print requested",module:"Quotations",recordId:activeId||"unsaved-draft"});win.print();});
      void Promise.all(Array.from(win.document.images).map(image=>image.decode().then(()=>true,()=>false))).then(results=>{
        if(win.closed)return;
        if(results.every(Boolean)){button.disabled=false;button.textContent="Print / Save as PDF";}
        else{button.textContent="Images unavailable";if(printStatus)printStatus.textContent="One or more document images could not load. Close this window and review the quotation before exporting.";}
      });
    }
  }
  const f=(label:string,k:Exclude<keyof Quote,"days"|"flights"|"inclusions"|"exclusions"|"extra"|"serviceData"|"referenceGallery">,type="text")=> <Field label={label} value={q[k]} type={type} onChange={v=>update(k,v)}/>;
  return <div className={styles.page}>
    <div className={styles.line}><div><p className={styles.eyebrow}>REVIEW PROTOTYPE</p><h1>Quotation Builder</h1><p className={styles.muted}>Create reusable content, customize a proposal and export a draft PDF.</p></div><button className={styles.primary} disabled={tab!=="builder"||imageBusy||!imagesReady} onClick={printQuote}><Download size={16} aria-hidden="true"/>Print / Save PDF</button></div>
    
    <section className={styles.panel}><h2>Service type</h2><p className={styles.muted}>Select the service to adapt the form, content library and PDF. Fields are proposed for MET review.</p><div className={styles.serviceGrid}>{(Object.keys(services) as Service[]).map(s=><button key={s} aria-pressed={s===service} onClick={()=>changeService(s)}>{services[s].label}</button>)}</div></section>
    <CompactTabs label="Quotation sections" items={[{value:"builder",label:"Create quotation"},{value:"library",label:"Quotation library"},{value:"history",label:"Quotation history",count:history.length}]} value={tab} onChange={v=>setTab(v as typeof tab)}/>
    <p role="status" className={styles.muted}>{status}</p>
    {tab==="history"?<section className={styles.panel}><div className={styles.line}><h2>Quotation monitoring</h2><span className={styles.eyebrow}>LOCAL DEMO</span></div><p className={styles.muted}>Saved snapshots are separate from reusable presets. Statuses are proposed labels only; no quotation is actually sent, accepted or approved by the portal.</p><CompactTabs label="Quotation status" items={["All statuses",...quoteStatuses].map(v=>({value:v,label:v==="All statuses"?"All quotations":v,count:history.filter(x=>(v==="All statuses"||x.status===v)&&(historyService==="All types"||x.service===historyService)&&[x.quote.title,x.quote.client,x.quote.reference].join(" ").toLowerCase().includes(historyQuery.toLowerCase())).length}))} value={historyFilter} onChange={setHistoryFilter}/><Toolbar search={{value:historyQuery,onChange:setHistoryQuery,placeholder:"Search title, client or reference…"}} filters={[{key:"type",label:"Form type",value:historyService,onChange:setHistoryService,options:[{value:"All types",label:"All types"},...(Object.keys(services) as Service[]).map(x=>({value:x as string,label:services[x].label}))]}]}/>
    {history.filter(x=>(historyFilter==="All statuses"||x.status===historyFilter)&&(historyService==="All types"||x.service===historyService)&&[x.quote.title,x.quote.client,x.quote.reference].join(" ").toLowerCase().includes(historyQuery.toLowerCase())).sort((a,b)=>b.updated.localeCompare(a.updated)).map(x=><div className={styles.item} key={x.id}><div className={styles.line}><div><strong>{x.quote.title}</strong><p className={styles.muted}>{services[x.service].label} · {x.quote.reference||"No reference"} · {x.quote.client||"No client"} · {x.status}</p><small>Saved {new Date(x.updated).toLocaleString()}</small></div><div className={styles.actions}><button onClick={()=>openQuote(x)}>Open / edit</button><button onClick={()=>openQuote(x,true)}>Duplicate</button><button onClick={async ()=>{if(linked(x.id)){setStatus("Cannot remove a quotation linked to a booking, document or sale.");return;}if(await confirmDialog("Remove this local quotation snapshot?")){if(saveHistory(history.filter(y=>y.id!==x.id))){if(activeId===x.id)resetRecord();setStatus("Snapshot removed.");}else setStatus("Unable to remove snapshot.");}}}>Remove</button></div></div></div>)}
    {!history.some(x=>(historyFilter==="All statuses"||x.status===historyFilter)&&(historyService==="All types"||x.service===historyService)&&[x.quote.title,x.quote.client,x.quote.reference].join(" ").toLowerCase().includes(historyQuery.toLowerCase()))&&<p className={styles.muted}>No matching saved quotations. Create a quotation and save a snapshot.</p>}</section>:tab==="library"?<div className={styles.stack}>
      <ServiceLibrary key={service} schema={schema} data={data} service={service} entries={library.servicePresets||[]} onSave={entries=>persist({...library,servicePresets:entries})} onUse={async d=>{if(await confirmDialog("Replace the current service-specific fields with this preset? Enter new prices, dates and transaction details.")){updateData(structuredClone(d));setTab("builder");setStatus("Service preset applied. Review missing transaction fields.");}}}/>
      <section className={styles.panel}><h2>Reusable inclusions &amp; exclusions · {config.label}</h2><p className={styles.muted}>Add once, select whenever needed. Removing a library entry does not change a draft already using it.</p><div className={styles.two}>{(["inclusions","exclusions"] as const).map(k=><div key={k} className={styles.stack}><h3>{k==="inclusions"?"Inclusions":"Exclusions"}</h3>{library[k].map((x,i)=><div className={styles.line} key={i}><span>{x}</span><button onClick={()=>persist({...library,[k]:library[k].filter((_,j)=>j!==i)})}>Remove</button></div>)}<Field label="New entry" value={newItems[k]} onChange={v=>setNewItems(old=>({...old,[k]:v}))}/><button onClick={()=>addLibrary(k)}>+ Add to library</button></div>)}</div></section>
      {config.itinerary&&<section className={styles.panel}><h2>Itinerary templates</h2>{library.itineraries.map((x,i)=><div className={styles.line} key={i}><span>{x.name} · {x.days.length} days</span><div className={styles.actions}><button onClick={()=>{setEditing(i);setItName(x.name);setItDays(structuredClone(x.days));}}>Edit</button><button onClick={()=>{persist({...library,itineraries:library.itineraries.filter((_,j)=>j!==i)});setEditing(null);setItName("");setItDays([{route:"",activities:""}]);}}>Remove</button></div></div>)}<Field label="Template name" value={itName} onChange={setItName}/><Days days={itDays} onChange={setItDays}/><div className={styles.actions}><button className={styles.primary} onClick={saveItinerary}>{editing===null?"Save new itinerary":"Update itinerary"}</button>{editing!==null&&<button onClick={()=>{setEditing(null);setItName("");setItDays([{route:"",activities:""}]);}}>Cancel edit</button>}</div></section>}
      <section className={styles.panel}><h2>Saved quotation presets</h2><p className={styles.muted}>Save a reusable combination from the builder. Client fields, dates and transaction prices are not saved to presets.</p>{library.presets.map((x,i)=><div className={styles.line} key={i}><span>{x.name}</span><div className={styles.actions}><button onClick={async ()=>{if(await confirmDialog("Replace the current editor contents?")){resetRecord();setQ(fromPreset(x.data));setTab("builder");}}}>Use preset</button><button onClick={()=>persist({...library,presets:library.presets.filter((_,j)=>j!==i)})}>Remove</button></div></div>)}</section>
    </div>:<div className={styles.columns}><div className={styles.stack}>
      <section className={styles.panel}><h2>Start quotation</h2><div className={styles.actions}><button onClick={async ()=>{if(await confirmDialog("Replace the current editor contents?")){resetRecord();setQ(structuredClone(blank));}}}>Blank quotation</button><button onClick={loadSample}>{service==="tour"?"Load Boracay sample":"Load fictional example"}</button></div><label className={styles.field}><span>Apply a saved preset (replaces current draft)</span><Select value="" onChange={async e=>{if(e.target.value!==""&&await confirmDialog("Replace the current editor contents?")){resetRecord();setQ(fromPreset(library.presets[Number(e.target.value)].data));}}}><option value="">Choose preset…</option>{library.presets.map((x,i)=><option key={i} value={i}>{x.name}</option>)}</Select></label></section>
      <section className={styles.panel}><h2>{isVoucher?"Save voucher snapshot":"Save quotation snapshot"}</h2><p className={styles.muted}>{activeId?"Editing an existing saved quotation. Linked quotations are locked; duplicate to revise.":"New unsaved quotation."}</p>{!isVoucher&&<label className={styles.field}><span>Review status</span><Select value={quoteStatus} onChange={e=>setQuoteStatus(e.target.value as QuoteStatus)}>{quoteStatuses.map(x=><option key={x}>{x}</option>)}</Select></label>}<button className={styles.primary} disabled={imageBusy} onClick={saveQuote}>{activeId?"Update saved document":isVoucher?"Save new voucher":"Save new quotation"}</button></section>
      <section className={styles.panel}><h2>Client information</h2><label className={styles.field}><span>Copy demo account (optional)</span><Select value={links.accountId} onChange={e=>{const a=accounts.find(a=>a.id===e.target.value);setLinks(o=>({...o,accountId:e.target.value}));if(a)setQ(o=>({...o,client:a.name,email:a.email,phone:a.phone}));}}><option value="">Manual client</option>{accounts.filter(a=>a.status==="active"||a.id===links.accountId).map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</Select></label><div className={styles.two}>{f(service==="ticketing"||isVoucher?"Lead guest name":"Client name","client")}{f("Email","email","email")}{f("Contact number","phone","tel")}{f(referenceLabel,"reference")}{f("Date issued","issued")}</div><div className={styles.actions}><button type="button" onClick={()=>update("issued",manilaDate())}>Use today</button>{!["tour","education","ticketing"].includes(service)&&<button type="button" onClick={async ()=>{if(!q.reference||await confirmDialog("Replace the existing document number?"))update("reference",(isVoucher?"CV":"MET-QTN")+"-"+manilaDate().replaceAll("-","")+"-"+crypto.randomUUID().slice(0,8).toUpperCase());}}>Generate {isVoucher?"confirmation":"quotation"} number</button>}</div><ServiceEditor schema={schema} data={data} onChange={updateData} part="client" service={service}/></section>
      <section className={styles.panel}><h2>{config.label} details</h2><div className={styles.two}>{f(isTourLike(service)||service==="insurance"?"Tour name":"Proposal / document title","title")}{(isTourLike(service)||service==="insurance")&&<>{f("Travel dates","dates")}{f("Destination","destination")}{f("Package type / plan","packageType")}</>}{isTourLike(service)&&<>{f("Meeting point","meeting")}{f("Tour coverage","coverage")}</>}{isVoucher&&f("Package type","packageType")}{legacyFields.map(label=><Field key={label} label={label} value={q.extra[label]||""} onChange={v=>update("extra",{...q.extra,[label]:v})}/>)}{!isVoucher&&(!optionPricing||(service==="ticketing"&&!hasFares&&(q.price.trim()||q.flights.length>0)))&&f(service==="tour"?"Price per passenger ("+currencyOf(data)+")":service==="transport"?"Quoted service rate ("+currencyOf(data)+")":config.priceLabel,"price")}</div>{service==="ticketing"&&hasFares&&q.price.trim()&&<p className={styles.muted}>Legacy per-passenger price retained in the saved draft; fare option group rates are used in the document.</p>}</section><ServiceEditor schema={schema} data={data} onChange={updateData} service={service}/>
      {!isVoucher&&<section className={styles.panel}><h2>Internal costing &amp; references</h2><p className={styles.muted}>Internal only; excluded from PDF and presets. Copy PHP pre-tax package estimates without overwriting the client-facing unit price. Confirm total amounts manually.</p><label className={styles.field}><span>Supplier reference</span><Select value={links.vendorId} onChange={e=>setLinks(o=>({...o,vendorId:e.target.value,rateId:""}))}><option value="">Unassigned</option>{vendors.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}</Select></label><label className={styles.field}><span>Contracted rate reference (not a total)</span><Select value={links.rateId} onChange={e=>{const r=rates.find(r=>r.id===e.target.value);setLinks(o=>({...o,rateId:e.target.value,vendorId:r?.vendorId||o.vendorId}));}}><option value="">Unassigned</option>{rates.map(r=><option key={r.id} value={r.id}>{r.partner} · {r.currency} {r.net} / {r.unit} · {r.start} to {r.end}</option>)}</Select></label><label className={styles.field}><span>Copy saved PHP package estimate</span><Select value={links.estimateId} onChange={e=>{const estimate=estimates.find(x=>x.id===e.target.value);setLinks(o=>({...o,estimateId:e.target.value,...(estimate?{total:estimate.selling,directCost:estimate.cost,basis:estimate.costingId?"Costing snapshot · pre-tax PHP whole package · "+(estimate.reviewStatus||"Review required"):"Total package estimate (review before use)"}:{})}));}}><option value="">Manual costing</option>{estimates.filter(x=>x.currency==="PHP").map(x=><option key={x.id} value={x.id}>{x.name} · PHP {x.selling}{x.reviewStatus?" · "+x.reviewStatus:""}</option>)}</Select></label>{estimates.find(x=>x.id===links.estimateId&&x.costingId)&&<div className={styles.muted}><p>Selected costing snapshot: {estimates.find(x=>x.id===links.estimateId)?.reviewStatus}. Base PHP per passenger: {estimates.find(x=>x.id===links.estimateId)?.perPaxSelling} ({estimates.find(x=>x.id===links.estimateId)?.pax} pax). Does not include tax + service.</p>{(service==="tour"&&currencyOf(data)==="PHP"||service==="ticketing"&&!hasFares&&!!(q.price.trim()||q.flights.length))&&<button type="button" onClick={async ()=>{const e=estimates.find(x=>x.id===links.estimateId&&x.costingId);if(e&&e.perPaxSelling&&Number.isFinite(Number(e.perPaxSelling))&&Number(e.perPaxSelling)>0&&await confirmDialog("Copy this PRE-TAX PHP per-passenger retail price into the client-facing field? Verify passenger count, inclusions and settlement basis before generating any PDF.")){update("price",e.perPaxSelling);}}}>Copy base retail price per passenger</button>}{service==="ticketing"&&hasFares&&currencyOf(data)==="PHP"&&<label className={styles.field}>Copy pre-tax whole-package PHP estimate to fare option<Select value="" onChange={async e=>{const id=e.target.value;const estimate=estimates.find(x=>x.id===links.estimateId);if(id&&estimate&&Number(estimate.selling)>0&&await confirmDialog("Copy this whole-package PHP estimate to the selected alternative? Verify it covers the quoted passenger count and fare option."))updateData({...data,groups:{...data.groups,fares:data.groups.fares.map(row=>row.id===id?{...row,values:{...row.values,rate:estimate.selling}}:row)}});}}><option value="">Choose fare option…</option>{data.groups.fares.map((row,i)=><option key={row.id} value={row.id}>{row.values.name||"Option "+(i+1)}</option>)}</Select></label>}<p>For other service types or currencies, verify and enter the appropriate client-facing rate manually.</p></div>}<Link href="/sourcing/cost-calculator">Open Cost &amp; Pricing Calculator</Link><Field label="Total selling price PHP (whole transaction, not per pax)" value={links.total} onChange={v=>setLinks(o=>({...o,total:v}))}/><Field label="Total direct cost PHP (whole transaction)" value={links.directCost} onChange={v=>setLinks(o=>({...o,directCost:v}))}/><Field label="Internal price basis / notes" multi value={links.basis} onChange={v=>setLinks(o=>({...o,basis:v}))}/><Link href="/operations">Open workflow hub</Link></section>}
      {config.itinerary&&<section className={styles.panel}><h2>Itinerary</h2><label className={styles.field}><span>Apply itinerary template (replaces current days)</span><Select value="" onChange={e=>{if(e.target.value!=="")update("days",structuredClone(library.itineraries[Number(e.target.value)].days));}}><option value="">Choose template…</option>{library.itineraries.map((x,i)=><option key={i} value={i}>{x.name}</option>)}</Select></label><Days days={q.days} onChange={v=>update("days",v)}/></section>}
      {(["inclusions","exclusions"] as const).map(k=><section className={styles.panel} key={k}><h2>{k==="inclusions"?"Package inclusions":"Package exclusions"}</h2><div className={styles.stack}>{Array.from(new Set([...library[k],...q[k]])).map(x=><label className={styles.check} key={x}><input type="checkbox" checked={q[k].includes(x)} onChange={e=>e.target.checked?addSelection(k,x):update(k,q[k].filter(y=>y!==x))}/>{x}</label>)}</div><Field label="Custom entry (this quotation only)" value={custom[k]} onChange={v=>setCustom(old=>({...old,[k]:v}))}/><button disabled={!custom[k].trim()} onClick={()=>{addSelection(k,custom[k].trim());setCustom(old=>({...old,[k]:""}));}}>+ Add custom entry</button></section>)}
      {(config.flights||service==="ticketing"&&!hasFares&&q.flights.length>0)&&<section className={styles.panel}><h2>Flight details</h2><p className={styles.muted}>Leave empty for packages without flights.</p>{q.flights.map((x,i)=><div className={styles.item} key={i}><Field label="Route" value={x.route} onChange={v=>update("flights",q.flights.map((y,j)=>i===j?{...y,route:v}:y))}/><Field label="Time (legacy / text)" value={x.time} onChange={v=>update("flights",q.flights.map((y,j)=>i===j?{...y,time:v}:y))}/>{(["date","origin","destination","etd","eta"] as const).map(k=><Field key={k} label={{date:"Flight date",origin:"Departure point",destination:"Arrival point",etd:"Departure time",eta:"Arrival time"}[k]} type={k==="date"?"date":k==="etd"||k==="eta"?"time":"text"} value={x[k]||""} onChange={v=>update("flights",q.flights.map((y,j)=>i===j?{...y,[k]:v}:y))}/>)}<button onClick={()=>update("flights",q.flights.filter((_,j)=>i!==j))}>Remove flight</button></div>)}<button onClick={()=>update("flights",[...q.flights,{route:"",time:""}])}>+ Add flight</button></section>}
      <ReferenceImages gallery={gallery} onChange={value=>update("referenceGallery",value)} onUpload={uploadImages} busy={imageBusy} message={imageMessage} urls={sources.urls} missing={sources.missing} ready={sources.ready} onRetry={sources.retry}/>
      <section className={styles.panel}><h2>Notes, terms &amp; signatories</h2>{(["notes","terms","cancellation","validity"] as const).filter(k=>!isVoucher||k==="notes").map(k=><Field key={k} label={{notes:"Special notes",terms:"Payment terms",cancellation:"Cancellation policy",validity:"Offer validity"}[k]} value={q[k]} multi onChange={v=>update(k,v)}/>)}<ServiceEditor schema={schema} data={data} onChange={updateData} part="sign" service={service}/><p className={styles.muted}>Demo names only. Displaying a designated approver is not approval; no signature is generated.</p></section>
      {!isVoucher&&<ServiceEditor schema={schema} data={data} onChange={updateData} part="bank" service={service}/>}
      <section className={styles.panel}><h2>Save reusable preset</h2><Field label="Preset name" value={presetName} onChange={setPresetName}/><button disabled={!presetName.trim()||!q.title.trim()} onClick={()=>{if(library.presets.some(x=>x.name.toLowerCase()===presetName.trim().toLowerCase())){setStatus("Preset name already exists.");return;}persist({...library,presets:[...library.presets,{name:presetName.trim(),data:toPreset(q,service)}]});setPresetName("");}}>Save as preset</button><p className={styles.muted}>Only reusable service structure and content is saved. Transaction prices, personal fields and booking references are excluded from the new structured fields. Do not enter client information in reusable text.</p></section>
    </div><aside className={styles.previewPanel}><div className={styles.line}><h2>Live PDF preview</h2><span className={styles.eyebrow}>DRAFT</span></div><div className={styles.paper} data-paper="" ref={preview}><QuotePreview q={q} service={service} company={company} gallery={gallery} imageUrls={sources.urls}/></div></aside></div>}
  </div>;
}
type Company={name:string;tagline:string;address:string;phone:string;email:string;website:string};
function QuotePreview({q,service,company,gallery,imageUrls}:{q:Quote;service:Service;company:Company;gallery:ReferenceGallery;imageUrls:Record<string,string>}) {
  const config=services[service];
  const detail=(label:string,v:string)=>v.trim()?<p><strong>{label}:</strong> {v}</p>:null;
  const data=q.serviceData||emptyData(),schema=schemaFor(service),currency=currencyOf(data),voucher=service==="voucher",hasFares=!!data.groups.fares?.length;
  const price=money(q.price,currency);
  const showPrice=!voucher&&(!["insurance","immigration","ticketing"].includes(service)||service==="ticketing"&&!hasFares&&!!q.price.trim());
  return <article>{data.values.cover==="Yes"&&<section className="quote-cover"><img src={metLogo.src} alt="MET Travel & Tours" style={{width:"150px",height:"auto"}}/><h1>{config.heading}</h1><p>{q.title}</p><p>Prepared by: {company.name}</p><p>{company.tagline}</p><small>REVIEW DRAFT · Not for client issuance</small></section>}<header><img src={metLogo.src} alt="MET Travel & Tours" style={{width:"100px",height:"auto"}}/><h1>{config.heading}</h1><small>REVIEW DRAFT · Not for client issuance</small></header>
    {detail("Prepared by",company.name)}{detail("Location",company.address)}{detail("Phone",company.phone)}{detail("Email",company.email)}{detail("Website",company.website)}{detail("Date issued",q.issued)}{detail(voucher?"Confirmation number":["tour","education","ticketing"].includes(service)?"CRM reference number":"Quotation number",q.reference)}
    <h2>Client information</h2>{detail(service==="ticketing"||voucher?"Lead guest name":"Client name",q.client)}{detail("Email",q.email)}{detail("Contact",q.phone)}<ServicePreview schema={schema} data={data} service={service} part="client"/>
    <h2>{config.label} details</h2>{detail(isTourLike(service)||service==="insurance"?"Tour name":"Proposal / document title",q.title)}<div className="quote-columns">{(isTourLike(service)||service==="insurance")&&<>{detail("Destination",q.destination)}{detail("Tour dates",q.dates)}{detail("Itinerary length",q.days.length?q.days.length+" days":"")}{detail("Package type",q.packageType)}{detail("Meeting point",q.meeting)}{detail("Tour coverage",q.coverage)}</>}{config.fields.filter(label=>q.extra[label]?.trim()).map(label=><div key={label}>{detail(label,q.extra[label])}</div>)}{voucher&&detail("Package type",q.packageType)}</div>{!voucher&&detail("Currency",currency)}{showPrice&&<div className="quote-price">{detail(service==="tour"?"Price per passenger ("+currency+")":service==="transport"?"Quoted service rate ("+currency+")":config.priceLabel,price)}</div>}<ServicePreview schema={schema} data={data} service={service}/>
    {!!q.inclusions.length&&<><h2>Package inclusions</h2><ul>{q.inclusions.map((x,i)=><li key={i}>{x}</li>)}</ul></>}
    {!!q.exclusions.length&&<><h2>Exclusions</h2><ul>{q.exclusions.map((x,i)=><li key={i}>{x}</li>)}</ul></>}
    {config.itinerary&&!!q.days.length&&<><h2>Itinerary</h2><table><thead><tr><th style={{width:"16%"}}>Day</th><th style={{width:"27%"}}>Route</th><th>Activities</th></tr></thead><tbody>{q.days.map((d,i)=><tr key={i}><td>Day {i+1}{d.date?" · "+d.date:""}</td><td>{d.route}</td><td>{d.activities}</td></tr>)}</tbody></table></>}
    {(config.flights||service==="ticketing"&&!hasFares)&&!!q.flights.length&&<><h2>Flight details</h2><table><thead><tr><th>Route</th><th>Time</th></tr></thead><tbody>{q.flights.map((x,i)=><tr key={i}><td>{x.date&&<p>{x.date}</p>}{x.route||[x.origin,x.destination].filter(Boolean).join(" → ")}</td><td>{x.etd||x.eta?[x.etd,x.eta].filter(Boolean).join(" – "):x.time}</td></tr>)}</tbody></table></>}
    {q.notes.trim()&&<><h2>Notes</h2><p>{q.notes}</p></>}
    {!voucher&&(q.terms.trim()||q.cancellation.trim()||q.validity.trim())&&<><h2>Payment terms &amp; conditions</h2>{detail("Payment",q.terms)}{detail("Cancellation",q.cancellation)}{detail("Validity",q.validity)}</>}
    {!voucher&&data.values.bank&&<><h2>Bank details (fictional only)</h2><ServicePreview schema={schema} data={data} service={service} part="bank"/></>}<h2>Signatories</h2><div className="quote-signatories"><div><strong>Prepared by</strong><p>{data.values.preparer||demoIdentity.creator}</p><small>{data.values.preparerRole||""}</small></div><div><strong>Designated approver (unconfirmed)</strong><p>{data.values.approver||"Not assigned"}</p><small>{data.values.approverRole||""}</small></div></div><p>Client conformity: {data.values.signatory||"____________________"} {data.values.signatoryRole||""}</p><small>Signature / date · Prototype only. No approval recorded.</small>
    <ReferencePreview gallery={gallery} urls={imageUrls}/>
  </article>;
}
