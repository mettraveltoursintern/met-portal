"use client";
import {useSyncExternalStore} from "react";
import {adminPath,type AuditInput,type DemoRole} from "./portal-index";
const ROLE="met-demo-audit-role-v1",LOG="met-demo-activity-log-v1",EVENT="met-demo-audit-change";
const LIMIT=1500;
export type AuditEvent=AuditInput&{id:string;at:string;actor:string;role:DemoRole;outcome:"Demo event"};
let storageFailed=false;
function subscribe(fn:()=>void){window.addEventListener(EVENT,fn);window.addEventListener("storage",fn);return()=>{window.removeEventListener(EVENT,fn);window.removeEventListener("storage",fn);};}
function signal(){window.dispatchEvent(new Event(EVENT));}
export function currentRole():DemoRole{try{return sessionStorage.getItem(ROLE)==="administrator"?"administrator":"employee";}catch{return "employee";}}
export function useDemoRole(){return useSyncExternalStore(subscribe,currentRole,()=>"employee" as DemoRole);}
export function setDemoRole(role:DemoRole){
 try{const old=currentRole();if(old===role)return;sessionStorage.setItem(ROLE,role);recordActivity({action:"Demo role changed",module:"Administration",recordId:"demo-session",changes:[{field:"role",before:old,after:role}]});signal();}catch{storageFailed=true;signal();}
}
export function recordActivity(input:AuditInput){
 try{
  const role=currentRole(),entry:AuditEvent={...input,id:crypto.randomUUID(),at:new Date().toISOString(),actor:role==="administrator"?"Demo administrator":"Demo employee",role,outcome:"Demo event"};
  const parsed:unknown=JSON.parse(localStorage.getItem(LOG)||"[]");
  const entries=Array.isArray(parsed)?parsed:[];
  localStorage.setItem(LOG,JSON.stringify([entry,...entries].slice(0,LIMIT)));signal();
 }catch{storageFailed=true;signal();}
}
export function useAuditFailure(){return useSyncExternalStore(subscribe,()=>storageFailed,()=>false);}
function readLogs(){if(currentRole()!=="administrator")return "[]";try{return localStorage.getItem(LOG)||"[]";}catch{return "[]";}}
export function useActivityLogs():AuditEvent[]{
 const raw=useSyncExternalStore(subscribe,readLogs,()=>"[]");
 try{const data:unknown=JSON.parse(raw);return Array.isArray(data)?data.filter(x=>x&&typeof x.id==="string"&&typeof x.at==="string"&&typeof x.action==="string"&&typeof x.module==="string"&&typeof x.recordId==="string"):[];}catch{return [];}
}
export function logRecordView(module:string,recordId:string){recordActivity({action:"Viewed",module,recordId});}
export function logAccessDenied(){recordActivity({action:"Access denied",module:"Administration",recordId:adminPath});}
