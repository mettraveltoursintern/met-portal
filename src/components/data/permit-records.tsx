"use client";
import {useSyncExternalStore} from "react";
import {DOCUMENT_CATEGORIES} from "@/lib/form-options";
import {manilaDate,permitStatus} from "@/lib/demo/corporate";
import {opts,type DemoRow} from "./DemoRegister";
import {field} from "./HrTools";
import details from "./RecordDetails.module.css";

// Shared by Accreditations & Permits and the Document Library so both edit a permit the same way.
export const permitFields=[field("photo","Document photo",false,{type:"image",help:"Upload a photo or scan of the certificate. It appears on the card."}),field("title","Document title",true),field("issuer","Issuing body",true),field("reference","Sample reference number"),field("category","Document category",true,{options:opts(DOCUMENT_CATEGORIES)}),field("issued","Issue date",false,{type:"date"}),field("expiry","Expiry date (leave blank if unknown / not applicable)",false,{type:"date"}),field("custodian","Demo custodian"),field("source","Public sample document URL",false,{type:"url"}),field("notes","Validity / renewal notes",false,{type:"textarea"})];
export const permitDateError=(x:DemoRow)=>x.issued&&x.expiry&&x.expiry<x.issued?"Expiry precedes issue date.":undefined;

// The server snapshot is deterministic. Read the current Manila date only in the browser.
function subscribeDate(notify:()=>void){
 const interval=window.setInterval(notify,60_000);
 window.addEventListener("focus",notify);
 return ()=>{window.clearInterval(interval);window.removeEventListener("focus",notify);};
}
const serverDate=()=>"";
export const useManilaDate=()=>useSyncExternalStore(subscribeDate,manilaDate,serverDate);
export const withPermitStatus=(x:DemoRow,asOf:string):DemoRow=>({...x,status:x.archived?"Archived":x.expiry&&!asOf?"Date pending":permitStatus(x.expiry,asOf)});

export function ArchiveButton({row,onToggle}:{row:DemoRow;onToggle:()=>void}){
 return <button type="button" className={details.btn} onClick={onToggle}>{row.archived?"Restore":"Archive"}</button>;
}
