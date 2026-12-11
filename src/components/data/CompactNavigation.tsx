"use client";
import {createContext,useContext,type ReactNode} from "react";
import styles from "./CompactNavigation.module.css";
export type CompactItem={value:string;label:ReactNode;count?:number};
/** Tabs nested inside other tabs render as a quieter segmented control, so two stacked tab rows never look alike. */
export const NestedTabsContext=createContext(0);
export function CompactTabs({items,value,onChange,label="Sections"}:{items:CompactItem[];value:string;onChange:(value:string)=>void;label?:string}){
 const depth=useContext(NestedTabsContext);
 return <div className={`${styles.tabs} ${depth===1?styles.tabsNested:depth>=2?styles.tabsPlain:""}`} role="group" aria-label={label}>{items.map(item=><button type="button" key={item.value} className={styles.tab} aria-pressed={value===item.value} onClick={()=>onChange(item.value)}>{item.label}{item.count!==undefined&&<span className={styles.count}>{item.count}</span>}</button>)}</div>;
}
export function InlineMetrics({items,label="Summary"}:{items:{label:string;value:ReactNode;note?:string}[];label?:string}){
 return <dl className={styles.metrics} aria-label={label}>{items.map(item=><div className={styles.metric} key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd>{item.note&&<dd className={styles.note}>{item.note}</dd>}</div>)}</dl>;
}
