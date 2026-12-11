"use client";
import { useState } from "react";
import { Toolbar,ToolbarMenuButton } from "@/components/data/Toolbar";
import { ServiceCard } from "@/components/data/ServiceCard";
import { ServiceDetailDialog } from "@/components/data/ServiceDetailDialog";
import { EditServiceDialog,type ServiceFormValues } from "@/components/data/EditServiceDialog";
import { Metrics } from "@/components/data/DemoRegister";
import { useServiceCatalog } from "@/lib/demo/master";
import { blankService,buildService } from "@/lib/demo/service-actions";
import { serviceSummary } from "@/lib/fixtures/service-details";
import type { Service } from "@/lib/fixtures/services";
import { SlidersHorizontal } from "lucide-react";
import base from "./page.module.css";
import styles from "@/components/data/OperationalDraft.module.css";
import toolbarStyles from "@/components/data/Toolbar.module.css";
const sortOptions=[
 {value:"title:asc",label:"Title (A–Z)"},
 {value:"title:desc",label:"Title (Z–A)"},
 {value:"category:asc",label:"Category (A–Z)"},
 {value:"category:desc",label:"Category (Z–A)"},
];
export default function ServicesCatalogPage(){
 const [rows,save]=useServiceCatalog();const [query,setQuery]=useState("");const [category,setCategory]=useState("all");const [view,setView]=useState<"table"|"cards">("cards");const [edit,setEdit]=useState<string|null>(null);const [message,setMessage]=useState("");const [detail,setDetail]=useState<Service|null>(null);const [sortSpec,setSortSpec]=useState(sortOptions[0].value);
 const categories=Array.from(new Set(rows.map(x=>x.category))).sort();
 const visible=rows.filter(x=>!x.archived&&(category==="all"||category===x.category)&&[x.title,serviceSummary(x),x.category].join(" ").toLowerCase().includes(query.toLowerCase()));
 const [sortKey,sortDir]=sortSpec.split(":") as ["title"|"category",string];
 const sorted=[...visible].sort((a,b)=>a[sortKey].localeCompare(b[sortKey])*(sortDir==="desc"?-1:1));
 const groups=Array.from(new Set(sorted.map(x=>x.category))).sort((a,b)=>a.localeCompare(b)*(sortSpec==="category:desc"?-1:1)).map(c=>({category:c,items:sorted.filter(x=>x.category===c)}));
 function start(x?:Service){setDetail(null);setEdit(x?.id||"new");setMessage("");}
 const editing=edit==="new"?undefined:rows.find(x=>x.id===edit);
 function saveService(values:ServiceFormValues){const {record,error}=buildService(values,rows,edit);if(!record){setMessage(error||"");return;}if(save(editing?rows.map(x=>x.id===editing.id?record:x):[...rows,record])){setEdit(null);setMessage("Sample service saved in this browser.");}else setMessage("Unable to save in this browser.");}
 function toggleArchive(x:Service){setMessage(save(rows.map(r=>r.id===x.id?{...r,archived:!r.archived}:r))?"Service status updated.":"Unable to save.");setDetail(null);}
 return <div className={styles.stack}><div className={styles.header}><div><h1>Services Offered</h1><p>Explore the travel and tour services MET offers to clients, from curated tour packages and educational trips to transport, accommodation and ticketing.</p></div><button type="button" className={toolbarStyles.primary} onClick={()=>start()}>+ Add Service</button></div> <Metrics items={[{label:"Active services",value:rows.filter(x=>!x.archived).length},{label:"Categories",value:categories.length},{label:"Archived",value:rows.filter(x=>x.archived).length}]}/>
 <p role="status" className={styles.muted}>{!edit&&message}</p><Toolbar search={{value:query,onChange:setQuery,placeholder:"Search services…"}} filters={[{key:"category",label:"Category",value:category,onChange:setCategory,options:[{value:"all",label:"All categories"},...categories.map(c=>({value:c,label:c}))]}]} actions={<ToolbarMenuButton id="sort" label="Filters" icon={<SlidersHorizontal size={15} aria-hidden="true"/>} menu={<ul className={toolbarStyles.sortMenu} role="listbox">{sortOptions.map(o=><li key={o.value}><button type="button" role="option" aria-selected={sortSpec===o.value} className={sortSpec===o.value?toolbarStyles.sortItemActive:toolbarStyles.sortItem} onClick={()=>setSortSpec(o.value)}>{o.label}</button></li>)}</ul>}/>} view={{value:view,onChange:setView}}/>
 {view==="cards"?<div className={base.groups}>{groups.map(g=><section key={g.category}><div className={base.groupHeader}><h2 className={base.groupTitle}>{g.category}</h2><span className={base.groupCount}>{g.items.length} {g.items.length===1?"service":"services"}</span></div><div className={`${base.grid} stagger`}>{g.items.map(x=><ServiceCard key={x.id} service={x} onOpen={setDetail}/>)}</div></section>)}</div>:<div className={styles.tableWrap}><table><thead><tr><th>Service</th><th>Category</th><th>Description</th></tr></thead><tbody>{sorted.map(x=><tr key={x.id} className={base.row} onClick={()=>setDetail(x)}><td>{x.title}{x.archived&&<small>Archived</small>}</td><td>{x.category}</td><td>{serviceSummary(x)}</td></tr>)}</tbody></table></div>}{!sorted.length&&<p className={styles.empty}>No matching services.</p>}
 {detail&&<ServiceDetailDialog service={detail} onClose={()=>setDetail(null)} onEdit={start} onToggleArchive={toggleArchive}/>}
 {edit&&<EditServiceDialog isNew={edit==="new"} categories={categories} message={message} initial={editing?{title:editing.title,category:editing.category,description:editing.description,profileUrl:editing.profileUrl||"",photoUrl:editing.photoUrl||"",image:editing.image||""}:blankService} onCancel={()=>setEdit(null)} onSave={saveService}/>}
 </div>;
}
