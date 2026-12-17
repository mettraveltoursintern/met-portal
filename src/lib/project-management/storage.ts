"use client";
import {useMemo,useSyncExternalStore} from "react";
import {recordActivity} from "@/lib/activity-log";
import {parseWorkspace,seedWorkspace,validateWorkspace,emptyWorkspace,type Workspace} from "./model";
const KEY="met-demo-project-workspace-v1", EVENT="met-demo-project-workspace";
const fallback=JSON.stringify(seedWorkspace());
const failed="!unavailable";
function read(){try{return localStorage.getItem(KEY)??fallback;}catch{return failed;}}
function subscribe(fn:()=>void){window.addEventListener("storage",fn);window.addEventListener(EVENT,fn);return()=>{window.removeEventListener("storage",fn);window.removeEventListener(EVENT,fn);};}
export function useProjectWorkspace(){
 const raw=useSyncExternalStore(subscribe,read,()=>fallback);
 const parsed=useMemo(()=>{try{return {data:parseWorkspace(raw),error:""};}catch{return {data:emptyWorkspace,error:"Project storage is unavailable or invalid. No changes will be saved over it."};}},[raw]);
 function save(next:Workspace, action:"Created"|"Updated"|"Deleted",recordId:string):string|null{
  if(parsed.error)return parsed.error;
  const problem=validateWorkspace(next);if(problem)return problem;
  try{
   if(read()!==raw)return "Records changed in another tab. Reopen the editor and try again.";
   localStorage.setItem(KEY,JSON.stringify({...next,revision:parsed.data.revision+1}));
   window.dispatchEvent(new Event(EVENT));
  }catch{return "Unable to save changes to this browser.";}
  recordActivity({action,module:"Project Management",recordId});
  if(action==="Deleted"){
   // Audit each cascading deletion and each surviving task whose prerequisites changed.
   const remaining=new Map(next.tasks.map(t=>[t.id,t]));
   for(const old of parsed.data.tasks){
    const task=remaining.get(old.id);
    if(!task&&old.id!==recordId)recordActivity({action:"Deleted",module:"Project Management",recordId:old.id});
    else if(task&&task.dependencies.join("\u0000")!==old.dependencies.join("\u0000"))recordActivity({action:"Updated",module:"Project Management",recordId:task.id,changes:[{field:"dependencies",before:old.dependencies.join(", "),after:task.dependencies.join(", ")}]});
   }
  }
  return null;
 }
 return {...parsed,save};
}
