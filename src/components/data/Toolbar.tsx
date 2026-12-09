"use client";
import {createContext,useContext,useState,type ReactNode} from "react";
import {List,LayoutGrid,ChevronDown} from "lucide-react";
import {SearchInput} from "@/components/ui/SearchInput";
import styles from "./Toolbar.module.css";

export interface ToolbarFilter{key:string;label:string;value:string;onChange:(value:string)=>void;options:{value:string;label:string}[]}
export interface ToolbarView{value:"table"|"cards";onChange:(value:"table"|"cards")=>void}
export interface ToolbarPrimaryAction{label:string;onClick:()=>void}

const DropdownContext=createContext<{openKey:string|null;setOpenKey:(key:string|null)=>void}>({openKey:null,setOpenKey:()=>{}});

/** A toolbar icon button that opens a menu; only one such menu (or filter dropdown) stays open at a time. */
export function ToolbarMenuButton({id,label,icon,menu}:{id:string;label:string;icon:ReactNode;menu:ReactNode}){
 const {openKey,setOpenKey}=useContext(DropdownContext);
 const open=openKey===id;
 return <div className={styles.sortWrap} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setOpenKey(null);}}>
  <button type="button" className={styles.iconBtn} aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={()=>setOpenKey(open?null:id)}>{icon}</button>
  {open&&<div onClick={()=>setOpenKey(null)}>{menu}</div>}
 </div>;
}

function FilterDropdown({filter}:{filter:ToolbarFilter}){
 const {openKey,setOpenKey}=useContext(DropdownContext);
 const open=openKey===filter.key;
 const current=filter.options.find(o=>o.value===filter.value)?.label||filter.label;
 return <div className={styles.filterWrap} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setOpenKey(null);}}>
  <button type="button" className={styles.filterTrigger} aria-haspopup="listbox" aria-expanded={open} onClick={()=>setOpenKey(open?null:filter.key)}>
   <span>{current}</span><ChevronDown size={14} aria-hidden="true"/>
  </button>
  {open&&<ul className={styles.sortMenu} role="listbox" aria-label={filter.label}>
   {filter.options.map(o=><li key={o.value}><button type="button" role="option" aria-selected={filter.value===o.value} className={filter.value===o.value?styles.sortItemActive:styles.sortItem} onClick={()=>{filter.onChange(o.value);setOpenKey(null);}}>{o.label}</button></li>)}
  </ul>}
 </div>;
}

/**
 * Universal page toolbar: search + filters on the left, page-specific
 * actions, the Tile/Table view toggle and the primary action button on
 * the right. Each slot is optional so a page shows only what applies
 * to it, while every page gets the same row, heights and spacing.
 */
export function Toolbar({search,filters=[],actions,view,primaryAction}:{
 search?:{value:string;onChange:(value:string)=>void;placeholder?:string};
 filters?:ToolbarFilter[];
 actions?:ReactNode;
 view?:ToolbarView;
 primaryAction?:ToolbarPrimaryAction;
}){
 const [openKey,setOpenKey]=useState<string|null>(null);
 return <DropdownContext.Provider value={{openKey,setOpenKey}}>
 <div className={styles.toolbar}>
  {search&&<SearchInput value={search.value} onChange={search.onChange} placeholder={search.placeholder}/>}
  {filters.map(f=><FilterDropdown key={f.key} filter={f}/>)}
  {actions}
  {view&&(
   <div className={styles.viewToggle} role="group" aria-label="Switch view">
    <button type="button" className={`${styles.viewBtn} ${view.value==="table"?styles.viewBtnActive:""}`} aria-pressed={view.value==="table"} aria-label="Table view" onClick={()=>view.onChange("table")}>
     <List size={15} aria-hidden="true"/>
    </button>
    <button type="button" className={`${styles.viewBtn} ${view.value==="cards"?styles.viewBtnActive:""}`} aria-pressed={view.value==="cards"} aria-label="Tile view" onClick={()=>view.onChange("cards")}>
     <LayoutGrid size={15} aria-hidden="true"/>
    </button>
   </div>
  )}
  {primaryAction&&<button type="button" className={styles.primary} onClick={primaryAction.onClick}>+ {primaryAction.label}</button>}
 </div>
 </DropdownContext.Provider>;
}
