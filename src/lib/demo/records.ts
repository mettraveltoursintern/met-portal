"use client";
import { useMemo,useSyncExternalStore } from "react";
import {diffRecords,modules} from "@/lib/portal-index";
import {recordActivity} from "@/lib/activity-log";
const event="met-operational-demo-records";
function subscribe(fn:()=>void){window.addEventListener("storage",fn);window.addEventListener(event,fn);return()=>{window.removeEventListener("storage",fn);window.removeEventListener(event,fn);};}
export function useDemoRecords<T>(key:string,seed:T[]){
 const fallback=JSON.stringify(seed);
 const raw=useSyncExternalStore(subscribe,()=>{try{return localStorage.getItem(key)||fallback;}catch{return fallback;}},()=>fallback);
 const records=useMemo(()=>{try{const v=JSON.parse(raw);return Array.isArray(v)?v as T[]:seed;}catch{return seed;}},[raw,seed]);
 function save(next:T[]){let changes:ReturnType<typeof diffRecords>=[];try{if(modules[key]){let before=records;try{const stored=JSON.parse(localStorage.getItem(key)||fallback);if(Array.isArray(stored))before=stored;}catch{}changes=diffRecords(key,before,next);}localStorage.setItem(key,JSON.stringify(next));window.dispatchEvent(new Event(event));}catch{return false;}for(const change of changes)recordActivity(change);return true;}
 return [records,save] as const;
}
export function safeExternalUrl(value:string){try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password?u.href:null;}catch{return null;}}
