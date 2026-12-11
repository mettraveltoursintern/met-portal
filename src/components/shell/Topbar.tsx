"use client";
import type {ReactNode} from "react";
import Link from "next/link";
import { useRef, useState } from "react";
import { useDismissable } from "@/lib/popups";
import { useExitAnimation } from "@/lib/motion";
import { Search } from "lucide-react";
import { navGroups } from "@/lib/nav/registry";
import styles from "./Topbar.module.css";
import { ProfileMenu } from "./ProfileMenu";
import { Notifications } from "./Notifications";

const destinations=navGroups.flatMap(group=>group.links.map(link=>({...link,group:group.label})));
export function Topbar({menu}:{menu?:ReactNode}){
 const [query,setQuery]=useState("");
 const [open,setOpen]=useState(false);
 const term=query.trim().toLowerCase();
 const searchRef=useRef<HTMLDivElement>(null);
 useDismissable(open&&!!term,()=>setOpen(false),searchRef);
 const resultsRef=useRef<HTMLDivElement>(null);
 useExitAnimation(resultsRef,open&&!!term);
 const matches=term?destinations.filter(x=>(x.label+" "+x.group).toLowerCase().includes(term)).slice(0,8):[];
 return <header className={styles.topbar}>{menu}
  <div ref={searchRef} className={styles.searchWrap} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false);}}>
   <div className={styles.search}><Search size={16} aria-hidden="true"/><input aria-label="Search portal pages" placeholder="Search pages…" value={query} onFocus={()=>setOpen(true)} onChange={e=>{setQuery(e.target.value);setOpen(true);}} onKeyDown={e=>{if(e.key==="Escape")setOpen(false);}}/></div>
   {open&&term&&<div ref={resultsRef} className={styles.results}>{matches.length?matches.map(x=><Link key={x.href} href={x.href} onClick={()=>{setQuery("");setOpen(false);}}><strong>{x.label}</strong><small>{x.group}</small></Link>):<p>No matching pages.</p>}</div>}
  </div>
  <div className={styles.actions}><Notifications/><ProfileMenu/></div>
 </header>;
}
