"use client";
import Link from "next/link";
import { useState } from "react";
import { useIdentity } from "@/lib/auth/Identity";
import { Search, Settings } from "lucide-react";
import { navGroups } from "@/lib/nav/registry";
import styles from "./Topbar.module.css";

const destinations=navGroups.flatMap(group=>group.links.map(link=>({...link,group:group.label})));
export function Topbar(){
 const identity=useIdentity();
 const [query,setQuery]=useState("");
 const [open,setOpen]=useState(false);
 const term=query.trim().toLowerCase();
 const matches=term?destinations.filter(x=>(x.label+" "+x.group).toLowerCase().includes(term)).slice(0,8):[];
 return <header className={styles.topbar}>
  <div className={styles.searchWrap} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false);}}>
   <div className={styles.search}><Search size={16} aria-hidden="true"/><input aria-label="Search portal pages" placeholder="Search pages…" value={query} onFocus={()=>setOpen(true)} onChange={e=>{setQuery(e.target.value);setOpen(true);}} onKeyDown={e=>{if(e.key==="Escape")setOpen(false);}}/></div>
   {open&&term&&<div className={styles.results}>{matches.length?matches.map(x=><Link key={x.href} href={x.href} onClick={()=>{setQuery("");setOpen(false);}}><strong>{x.label}</strong><small>{x.group}</small></Link>):<p>No matching pages.</p>}</div>}
  </div>
  <div className={styles.actions}><span className={styles.reviewLabel}>Review mode</span><Link className={styles.iconButton} href="/settings" aria-label="Settings"><Settings size={18} aria-hidden="true"/></Link><div className={styles.avatar} aria-label={identity.name} title={identity.name}>{identity.name.split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase()}</div></div>
 </header>;
}
