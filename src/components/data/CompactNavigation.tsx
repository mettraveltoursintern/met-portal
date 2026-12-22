"use client";
import {createContext,useContext,useState,type ReactNode} from "react";
import {KpiStrip} from "@/components/summary/Summary";
import styles from "./CompactNavigation.module.css";
export type CompactItem={value:string;label:ReactNode;count?:number};
/** Tabs nested inside other tabs render as a quieter segmented control, so two stacked tab rows never look alike. */
export const NestedTabsContext=createContext(0);
export function CompactTabs({items,value,onChange,label="Sections"}:{items:CompactItem[];value:string;onChange:(value:string)=>void;label?:string}){
 const depth=useContext(NestedTabsContext);
 return <div className={`${styles.tabs} ${depth===1?styles.tabsNested:depth>=2?styles.tabsPlain:""}`} role="group" aria-label={label}>{items.map(item=><button type="button" key={item.value} className={styles.tab} aria-pressed={value===item.value} onClick={()=>onChange(item.value)}>{item.label}{item.count!==undefined&&<span className={styles.count}>{item.count}</span>}</button>)}</div>;
}
export function InlineMetrics({items,label="Summary"}:{items:{label:string;value:ReactNode;note?:string}[];label?:string}){
 return <KpiStrip items={items} label={label}/>;
}

/**
 * Overview first, then the page's records. Overview is the default view; the records keep their own
 * filters and tabs, which render one level quieter beneath this row.
 */
export function OverviewTabs({overview,records,recordsLabel,recordsCount}:{overview:ReactNode;records:ReactNode;recordsLabel:string;recordsCount?:number}){
 const depth=useContext(NestedTabsContext);const [view,setView]=useState("overview");
 return <div className={styles.views}>
  <CompactTabs label="Page views" items={[{value:"overview",label:"Overview"},{value:"records",label:recordsLabel,count:recordsCount}]} value={view} onChange={setView}/>
  <NestedTabsContext.Provider value={depth+1}><div key={view} className={`${styles.viewBody} fade-in`}>{view==="overview"?overview:records}</div></NestedTabsContext.Provider>
 </div>;
}
