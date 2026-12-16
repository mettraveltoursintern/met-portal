"use client";
import {createContext,useContext,useLayoutEffect,useRef,useState,type ReactNode} from "react";
import {useDismissable} from "@/lib/popups";
import {useExitAnimation} from "@/lib/motion";
import {List,LayoutGrid,Plus} from "lucide-react";
import {SearchInput} from "@/components/ui/SearchInput";
import {Select} from "@/components/ui/Select";
import styles from "./Toolbar.module.css";

export interface ToolbarFilter{key:string;label:string;value:string;onChange:(value:string)=>void;options:{value:string;label:string}[]}
export interface ToolbarView{value:"table"|"cards";onChange:(value:"table"|"cards")=>void}
export interface ToolbarPrimaryAction{label:string;onClick:()=>void}

const DropdownContext=createContext<{openKey:string|null;setOpenKey:(key:string|null)=>void}>({openKey:null,setOpenKey:()=>{}});

/** A toolbar icon button that opens a menu. Only one menu or dropdown is open at a time. */
export function ToolbarMenuButton({id,label,icon,menu}:{id:string;label:string;icon:ReactNode;menu:ReactNode}){
 const {openKey,setOpenKey}=useContext(DropdownContext);
 const open=openKey===id;
 const wrap=useRef<HTMLDivElement>(null);
 const panel=useRef<HTMLDivElement>(null);
 useDismissable(open,()=>setOpenKey(null),wrap);
 // Opens leftwards from the button; flips if that would leave the screen.
 useLayoutEffect(()=>{const el=panel.current?.firstElementChild as HTMLElement|null;if(!open||!el)return;if(el.getBoundingClientRect().left<8){el.style.right="auto";el.style.left="0";}},[open]);
 useExitAnimation(panel,open);
 return <div ref={wrap} className={styles.sortWrap} onKeyDown={e=>{if(e.key==="Escape")setOpenKey(null);}}>
  <button type="button" className={styles.sortTrigger} aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={()=>setOpenKey(open?null:id)}><span>Sort by</span>{icon}</button>
  {open&&<div ref={panel} onClick={()=>setOpenKey(null)}>{menu}</div>}
 </div>;
}

function FilterDropdown({filter}:{filter:ToolbarFilter}){
 return <div className={styles.filterWrap}>
  <Select aria-label={filter.label} value={filter.value} onChange={e=>filter.onChange(e.target.value)}>
   {filter.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
  </Select>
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
  {primaryAction&&<button type="button" className={styles.primary} onClick={primaryAction.onClick}><Plus size={16} aria-hidden="true"/>{primaryAction.label}</button>}
 </div>
 </DropdownContext.Provider>;
}
