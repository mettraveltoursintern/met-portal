"use client";
import {useState} from "react";
import {Maximize2} from "lucide-react";
import {OrgChart} from "@/components/data/OrgChart";
import styles from "@/components/data/OperationalDraft.module.css";
import chart from "@/components/data/OrgChart.module.css";
export default function Page(){
 const [enlarged,setEnlarged]=useState(false);
 return <div className={styles.stack}>
  <div className={styles.header}><div><h1>Organizational Chart</h1><p>Reporting lines and team structure across MET Travel &amp; Tours.</p></div><button type="button" className={chart.wide} onClick={()=>setEnlarged(true)}><Maximize2 size={15} aria-hidden="true" style={{marginRight:8}}/>Enlarge chart</button></div>
  <section className={styles.stack}>
   <p className={`${chart.hint} ${chart.wide}`}>Hover a card for a preview, or select it for details. MRF marks a position to be filled.</p>
   <OrgChart enlarged={enlarged} onCloseEnlarged={()=>setEnlarged(false)}/>
  </section>
 </div>;
}
