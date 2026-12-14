"use client";
import {useState,useEffect,useRef,type KeyboardEvent} from "react";
import {useRouter} from "next/navigation";
import {Search,ArrowUpRight,FileText,LayoutGrid} from "lucide-react";
import {navGroups} from "@/lib/nav/registry";
import {requestFocus} from "@/lib/focus";
import {Modal} from "@/components/ui/Modal";
import {confirmDialog} from "@/components/ui/confirm";
import {useDemoRole} from "@/lib/activity-log";
import {indexRecords,searchResults,modules,type SearchResult} from "@/lib/portal-index";
import {useDemoRecords} from "@/lib/demo/records";
import {useVendors,useRates,useBookings,useExhibitions} from "@/lib/demo/sourcing";
import {usePermits,useAccounts,useContacts,useCompanyProfile,useHq} from "@/lib/demo/corporate";
import {useQuotations} from "@/lib/demo/quotations";
import {useSales,useBudgets,useProjects,useForecasts} from "@/lib/demo/finance";
import {useDemoExpenses} from "@/lib/demo/expenses";
import {useBookingDocuments,useEstimates,useOrders,useCashEntries,useLiquidations} from "@/lib/demo/workflows";
import {useRequests,useEmployees,useJobs,useAssets,usePrograms,useMrf,useOpenings,useCandidates,useInterviews,useEnrollments,useCertificates,useBatches,useAttendance,useOvertime} from "@/lib/demo/hr";
import {useServiceCatalog,useDepartments} from "@/lib/demo/master";
import {useDocuments} from "@/components/data/DocumentLibrary";
import styles from "./QuickSearch.module.css";
const empty:unknown[]=[];
const pages:SearchResult[]=navGroups.flatMap(g=>g.links.map(l=>({key:l.href,label:l.label,detail:g.label,group:"Pages",path:l.href}))).concat([{key:"notifications",label:"Notifications",detail:"Portal alerts",group:"Pages",path:"/notifications"}]);
function useIndex(){
 const [quotes]=useQuotations(),[costings]=useDemoRecords("met-demo-package-costings-v1",empty);
 const [vendors]=useVendors(),[rates]=useRates(),[bookings]=useBookings(),[exhibitions]=useExhibitions(),[documents]=useDocuments(),[permits]=usePermits(),[accounts]=useAccounts(),[contacts]=useContacts(),[sales]=useSales(),[expenses]=useDemoExpenses(),[budgets]=useBudgets(),[requests]=useRequests(),[partners]=useBookingDocuments(0),[visas]=useBookingDocuments(1),[vouchers]=useBookingDocuments(2),[employees]=useEmployees(),[jobs]=useJobs(),[assets]=useAssets(),[programs]=usePrograms(),[services]=useServiceCatalog(),[departments]=useDepartments(),[orders]=useOrders(),[cash]=useCashEntries(),[liquidations]=useLiquidations(),[estimates]=useEstimates(),[mrf]=useMrf(),[openings]=useOpenings(),[candidates]=useCandidates(),[interviews]=useInterviews(),[enrollments]=useEnrollments(),[certificates]=useCertificates(),[batches]=useBatches(),[attendance]=useAttendance(),[overtime]=useOvertime(),[profile]=useCompanyProfile(),[hq]=useHq(),[projects]=useProjects(),[forecasts]=useForecasts();
 const datasets=[quotes,costings,vendors,rates,bookings,exhibitions,documents,permits,accounts,contacts,sales,expenses,budgets,requests,partners,visas,vouchers,employees,jobs,assets,programs,services,departments,orders,cash,liquidations,estimates,mrf,openings,candidates,interviews,enrollments,certificates,batches,attendance,overtime,profile,hq,projects,forecasts];
 return [...pages,...Object.keys(modules).flatMap((key,i)=>indexRecords(key,datasets[i]||[]))];
}
export function QuickSearch(){
 const [open,setOpen]=useState(false),trigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const handler=(e:globalThis.KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==="k"){e.preventDefault();if(!document.querySelector("[data-modal]:not(.motion-leaving)"))setOpen(true);}};window.addEventListener("keydown",handler);return()=>window.removeEventListener("keydown",handler);},[]);
 function close(){setOpen(false);requestAnimationFrame(()=>trigger.current?.focus());}
 return <><button ref={trigger} type="button" className={styles.trigger} onClick={()=>setOpen(true)} aria-label="Quick Search, Control or Command K"><Search size={16}/><span>Search portal…</span><kbd>Ctrl K / ⌘ K</kbd></button>{open&&<SearchDialog close={close} navigate={()=>setOpen(false)}/>}</>;
}
function SearchDialog({close,navigate}:{close:()=>void;navigate:()=>void}){
 const [query,setQuery]=useState(""),[active,setActive]=useState(0);
 const rows=useIndex(),role=useDemoRole(),router=useRouter();
 const results=searchResults(rows,query,role);
 const grouped=Array.from(new Set(results.map(x=>x.group))).flatMap(g=>results.filter(x=>x.group===g));
 const index=Math.min(active,Math.max(0,grouped.length-1));
 const input=useRef<HTMLInputElement>(null);
 useEffect(()=>{input.current?.focus();},[]);
 useEffect(()=>{document.getElementById("quick-result-"+index)?.scrollIntoView({block:"nearest"});},[index]);
 async function choose(r:SearchResult){if(window.location.pathname==="/sourcing/cost-calculator"&&r.path!==window.location.pathname&&!await confirmDialog("Leave the costing calculator? Unsaved work may require recovery."))return;if(r.recordId)requestFocus(r.path,r.recordId);navigate();router.push(r.path);}
 function key(e:KeyboardEvent<HTMLDivElement>){if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();setActive(grouped.length?(index+(e.key==="ArrowDown"?1:-1)+grouped.length)%grouped.length:0);}else if(e.key==="Enter"&&e.target===input.current&&grouped[index]){e.preventDefault();choose(grouped[index]);}}
 return <Modal title="Quick Search" subtitle="Find pages and saved sample records across the portal." onClose={close} size="md" icon={<Search size={20}/>}><div className={styles.dialog} onKeyDown={key}><label className={styles.input}><Search size={18}/><input ref={input} value={query} placeholder="Search pages, quotations, suppliers, documents…" aria-label="Search portal records" role="combobox" aria-expanded="true" aria-controls="quick-results" aria-activedescendant={grouped.length?"quick-result-"+index:undefined} onChange={e=>{setQuery(e.target.value);setActive(0);}}/></label><div className={styles.results} id="quick-results" role="listbox" aria-label="Search results">{grouped.map((r,i)=><div key={r.key}>{(i===0||grouped[i-1].group!==r.group)&&<div className={styles.group}>{r.group}</div>}<button type="button" id={"quick-result-"+i} role="option" aria-selected={index===i} className={styles.result} data-active={index===i} onMouseEnter={()=>setActive(i)} onClick={()=>choose(r)}>{r.group==="Pages"?<LayoutGrid size={17}/>:<FileText size={17}/>}<span><strong>{r.label}</strong><small>{r.detail||r.group}{r.group!=="Pages"&&!r.recordId?" · Opens module":""}</small></span><ArrowUpRight size={15}/></button></div>)}{!grouped.length&&<p className={styles.empty}>No matching results.</p>}</div><div className={styles.footer}><span>↑ ↓ Navigate · Enter to open</span><span>Esc to close</span></div><small className={styles.note}>Browser-local sample records. Administrator log access is simulated.</small></div></Modal>;
}
