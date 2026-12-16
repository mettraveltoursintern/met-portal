"use client";
import {useState} from "react";
import {Check,Maximize2,Pencil,Plus} from "lucide-react";
import {useDemoRole} from "@/lib/activity-log";
import {OrgChart} from "@/components/data/OrgChart";
import styles from "@/components/data/OperationalDraft.module.css";
import chart from "@/components/data/OrgChart.module.css";
export default function Page(){
 const [enlarged,setEnlarged]=useState(false);
 const [editMode,setEditMode]=useState(false);
 const [adding,setAdding]=useState(false);
 const canEdit=useDemoRole()==="administrator";
 const editing=editMode&&canEdit;
 return <div className={styles.stack}>
  <div className={styles.header}><div><h1>Organizational Chart</h1><p>Reporting lines and team structure across MET Travel &amp; Tours.</p></div><div className={styles.actions}><button type="button" className={chart.wide} onClick={()=>setEnlarged(true)}><Maximize2 size={15} aria-hidden="true"/>Enlarge chart</button><button type="button" className={editing?styles.primary:undefined} disabled={!canEdit} aria-pressed={editing} onClick={()=>setEditMode(v=>!v)}>{editing?<><Check size={16} aria-hidden="true"/>Done editing</>:<><Pencil size={16} aria-hidden="true"/>Edit chart</>}</button><button type="button" className={styles.primary} disabled={!canEdit} onClick={()=>setAdding(true)}><Plus size={16} aria-hidden="true"/>Add Person</button></div></div>
  <section className={styles.stack}>
   <p className={chart.hint}>{editing?"Select a box to edit its details or who it reports to.":"Hover a card for a preview, or select it for details. MRF marks a position to be filled."}{canEdit&&" Use the ⋯ menu on a box to edit or remove it."}{!canEdit&&" Editing needs the administrator demo role, switched from the profile menu."}</p>
   <OrgChart enlarged={enlarged} onCloseEnlarged={()=>setEnlarged(false)} canEdit={canEdit} editing={editing} adding={adding} onCloseAdd={()=>setAdding(false)}/>
  </section>
 </div>;
}
