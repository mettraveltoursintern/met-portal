"use client";
import { useMemo,useSyncExternalStore } from "react";
const event="met-operational-demo-records";
function subscribe(fn:()=>void){window.addEventListener("storage",fn);window.addEventListener(event,fn);return()=>{window.removeEventListener("storage",fn);window.removeEventListener(event,fn);};}
export function useDemoRecords<T>(key:string,seed:T[]){
 const fallback=JSON.stringify(seed);
 const raw=useSyncExternalStore(subscribe,()=>{try{return localStorage.getItem(key)||fallback;}catch{return fallback;}},()=>fallback);
 const records=useMemo(()=>{try{const v=JSON.parse(raw);return Array.isArray(v)?v as T[]:seed;}catch{return seed;}},[raw,seed]);
 function save(next:T[]){try{localStorage.setItem(key,JSON.stringify(next));window.dispatchEvent(new Event(event));return true;}catch{return false;}}
 return [records,save] as const;
}
export function safeExternalUrl(value:string){try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password?u.href:null;}catch{return null;}}
