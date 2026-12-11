"use client";
import {useState,useEffect,useRef,useContext,type ReactNode} from "react";
import {createPortal} from "react-dom";
import {Select} from "@/components/ui/Select";
import {useDepartments} from "@/lib/demo/master";
import {opts,type DemoRow,type FieldSpec} from "./DemoRegister";
import styles from "./OperationalDraft.module.css";
import {NestedTabsContext,CompactTabs} from "./CompactNavigation";
export const employment=opts(["Regular","Probationary","Contractual","Intern / OJT","Other"]);
export const field=(key:string,label:string,required=false,extra:Partial<FieldSpec>={}):FieldSpec=>({key,label,required,...extra});
export const defaults=(fields:FieldSpec[],overrides:Record<string,string>={}):DemoRow=>({id:"",...Object.fromEntries(fields.map(f=>[f.key,""])),...overrides});
export function useDepartmentOptions(existing:DemoRow[]=[]){const [d]=useDepartments();return opts(Array.from(new Set([...d.filter(x=>x.active).map(x=>x.name),...existing.map(x=>x.department).filter(Boolean)])));}
export const options=(rows:DemoRow[],key="name")=>rows.map(x=>({value:x.id,label:x[key]||x.id}));
export const duplicate=(x:DemoRow,all:DemoRow[],key:string)=>all.some(y=>y.id!==x.id&&y[key]?.toLowerCase()===x[key]?.toLowerCase());
/** Nested tabs become a single dropdown, shown beside the page's Add button when the page has a header slot. */
function TabSwitch({tabs,i,setI,host}:{tabs:{label:string;count?:number}[];i:number;setI:(n:number)=>void;host:React.RefObject<HTMLDivElement|null>}){
 const [slot,setSlot]=useState<Element|null>(null);
 useEffect(()=>{const el=host.current;if(!el)return;const find=()=>setSlot(el.querySelector("[data-tabs-slot]"));find();const mo=new MutationObserver(find);mo.observe(el,{childList:true,subtree:true});return()=>mo.disconnect();},[host,i]);
 const picker=<div className={styles.tabSwitch}><Select aria-label="View" value={String(i)} onChange={e=>setI(Number(e.target.value))}>{tabs.map((t,n)=><option key={n} value={String(n)}>{t.label+(t.count!==undefined?" ("+t.count+")":"")}</option>)}</Select></div>;
 return slot?createPortal(picker,slot):<div className={styles.tabSwitchRow}>{picker}</div>;
}
export function Tabs({tabs}:{tabs:{label:string;content:ReactNode;count?:number}[]}){const depth=useContext(NestedTabsContext);const [i,setI]=useState(0);const host=useRef<HTMLDivElement>(null);return <div className={styles.stack} ref={host}>{depth===1?<TabSwitch tabs={tabs} i={i} setI={setI} host={host}/>:<CompactTabs items={tabs.map((t,n)=>({value:String(n),label:t.label,count:t.count}))} value={String(i)} onChange={v=>{const n=Number(v);setI(n);}}/>}<NestedTabsContext.Provider value={depth+1}><div key={i} className="fade-in">{tabs[i].content}</div></NestedTabsContext.Provider></div>;}
