"use client";
import {useSyncExternalStore,useMemo} from "react";
import type {Report} from "./reports";
import {validDate} from "./model";
import {recordActivity} from "@/lib/activity-log";
const key="met-demo-project-reports-v1",event="met-demo-project-reports";
function read(){try{return localStorage.getItem(key)||"[]";}catch{return "!unavailable";}}
function subscribe(fn:()=>void){window.addEventListener("storage",fn);window.addEventListener(event,fn);return()=>{window.removeEventListener("storage",fn);window.removeEventListener(event,fn);};}
const string=(x:unknown):x is string=>typeof x==="string";
const count=(x:unknown):x is number=>typeof x==="number"&&Number.isInteger(x)&&x>=0;
const progress=(x:unknown)=>x===null||(count(x)&&x<=100);
function decode(raw:string):Report[]{
 const x:unknown=JSON.parse(raw);
 if(!Array.isArray(x)||x.length>100)throw Error("Invalid report history.");
 for(const r of x){
  if(!r||r.version!==1||!["id","scope","generated","today"].every(k=>string(r[k]))||!validDate(r.today)||(r.displayName!==undefined&&(!string(r.displayName)||r.displayName.length>100))||!count(r.revision)||!r.stats||!["total","done","ongoing","overdue"].every(k=>count(r.stats[k]))||!progress(r.stats.progress)||!r.filters||!["project","department","employee","from","to"].every(k=>string(r.filters[k]))||!Array.isArray(r.rows))throw Error("Invalid report.");
  for(const row of r.rows)if(!row||!["id","code","title","project","department","owner","start","end","completed","status","dependencies","blocker","conflict","next"].every(k=>string(row[k]))||!count(row.progress)||row.progress>100||!count(row.daysLate)||typeof row.milestone!=="boolean")throw Error("Invalid report row.");
  for(const group of [r.projects,r.departments,r.employees])if(!Array.isArray(group)||group.some(g=>!g||!string(g.name)||!count(g.total)||!count(g.done)||!count(g.overdue)||!progress(g.progress)))throw Error("Invalid report group.");
 }
 return x;
}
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
 function changeReport(id:string,kind:"rename"|"delete",name="",expected?:Report):string|null{
  try{
   const before=read(),rows=decode(before),target=rows.find(x=>x.id===id);
   if(!target)return "Report no longer exists.";
   if(expected&&JSON.stringify(target)!==JSON.stringify(expected))return "This report changed in another tab. Reopen the action and try again.";
   const clean=name.trim();
   if(kind==="rename"&&(!clean||clean.length>100))return "Enter a report name from 1 to 100 characters.";
   const next=kind==="delete"?rows.filter(x=>x.id!==id):rows.map(x=>x.id===id?{...x,displayName:clean}:x);
   if(read()!==before)return "History changed in another tab. Retry the action.";
   localStorage.setItem(key,JSON.stringify(next));window.dispatchEvent(new Event(event));
  }catch{return "Unable to update report history. Existing reports were not intentionally changed.";}
  recordActivity({action:kind==="delete"?"Deleted":"Updated",module:"Project report (demo)",recordId:id});return null;
 }
 return {...state,saveReport,renameReport:(r:Report,name:string)=>changeReport(r.id,"rename",name,r),deleteReport:(r:Report)=>changeReport(r.id,"delete","",r)};
}
