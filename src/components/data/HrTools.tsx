"use client";
import {useState,type ReactNode} from "react";
import {useDepartments} from "@/lib/demo/master";
import {opts,type DemoRow,type FieldSpec} from "./DemoRegister";
import styles from "./OperationalDraft.module.css";
export const employment=opts(["Regular","Probationary","Contractual","Intern / OJT","Other"]);
export const field=(key:string,label:string,required=false,extra:Partial<FieldSpec>={}):FieldSpec=>({key,label,required,...extra});
export const defaults=(fields:FieldSpec[],overrides:Record<string,string>={}):DemoRow=>({id:"",...Object.fromEntries(fields.map(f=>[f.key,""])),...overrides});
export function useDepartmentOptions(existing:DemoRow[]=[]){const [d]=useDepartments();return opts(Array.from(new Set([...d.filter(x=>x.active).map(x=>x.name),...existing.map(x=>x.department).filter(Boolean)])));}
export const options=(rows:DemoRow[],key="name")=>rows.map(x=>({value:x.id,label:x[key]||x.id}));
export const duplicate=(x:DemoRow,all:DemoRow[],key:string)=>all.some(y=>y.id!==x.id&&y[key]?.toLowerCase()===x[key]?.toLowerCase());
export function Tabs({tabs}:{tabs:{label:string;content:ReactNode}[]}){const [i,setI]=useState(0);return <div className={styles.stack}><div className={styles.actions}>{tabs.map((t,n)=><button key={t.label} aria-pressed={i===n} className={i===n?styles.primary:""} onClick={()=>{if(i!==n&&window.confirm("Switch tab? Unsaved changes will be discarded."))setI(n);}}>{t.label}</button>)}</div><div key={i}>{tabs[i].content}</div></div>;}
