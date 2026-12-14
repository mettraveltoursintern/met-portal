"use client";
import {useSyncExternalStore,useMemo} from "react";
import type {Report} from "./reports";
import {recordActivity} from "@/lib/activity-log";
const key="met-demo-project-reports-v1",event="met-demo-project-reports";
function read(){try{return localStorage.getItem(key)||"[]";}catch{return "!unavailable";}}
function subscribe(fn:()=>void){window.addEventListener("storage",fn);window.addEventListener(event,fn);return()=>{window.removeEventListener("storage",fn);window.removeEventListener(event,fn);};}
function decode(raw:string):Report[]{const x:unknown=JSON.parse(raw);if(!Array.isArray(x)||x.some(r=>!r||r.version!==1||typeof r.id!=="string"||typeof r.scope!=="string"||typeof r.generated!=="string"||typeof r.today!=="string"||!r.stats||!r.filters||!Array.isArray(r.rows)||!Array.isArray(r.projects)||!Array.isArray(r.departments)||!Array.isArray(r.employees)))throw Error("Invalid report history.");return x;}
export function useReportHistory(){
 const raw=useSyncExternalStore(subscribe,read,()=>"[]");
 const state=useMemo(()=>{try{return {history:decode(raw),historyError:""};}catch{return {history:[] as Report[],historyError:"Report history is unavailable or invalid. Existing storage will not be overwritten."};}},[raw]);
 function saveReport(r:Report):string|null{
  try{const before=read(),rows=decode(before);if(rows.some(x=>x.id===r.id))return null;
   if(rows.length>=100)return "History contains 100 reports. Export this report; local history is full.";
   if(read()!==before)return "History changed in another tab. Retry saving.";
   localStorage.setItem(key,JSON.stringify([r,...rows]));window.dispatchEvent(new Event(event));
  }catch{return "Could not save report history. You can still export the current preview.";}
  recordActivity({action:"Created",module:"Project report (demo)",recordId:r.id});return null;
 }
 return {...state,saveReport};
}
