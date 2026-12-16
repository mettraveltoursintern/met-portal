"use client";
import {useState} from "react";
import {Pencil} from "lucide-react";
import Image from "next/image";
import metLogo from "@/assets/met-logo.png";
import {ProfileEditor} from "@/components/data/ProfileEditor";
import {field} from "@/components/data/HrTools";
import type {DemoRow} from "@/components/data/DemoRegister";
import {useCompanyProfile} from "@/lib/demo/corporate";
import {CompactTabs,NestedTabsContext} from "@/components/data/CompactNavigation";
import {CompanyHistory} from "@/components/data/CompanyHistory";
import styles from "@/components/data/OperationalDraft.module.css";
const missing="Not supplied / pending confirmation";
const identity=(row:DemoRow)=><div className={styles.identity}><div className={styles.identityMain}><div className={styles.identityBrand}><Image src={metLogo} alt={row.name||"MET Travel & Tours"} className={styles.identityLogo} priority /><div className={styles.identityTaglineWrap}><span className={styles.identityEyebrow}>Official Tagline</span><p className={styles.identityTagline}>{row.tagline||missing}</p></div></div></div></div>;
const visionItems=(row:DemoRow)=>[{label:"Vision",value:row.vision},{label:"Mission",value:row.mission}].filter(x=>x.value);
export default function Page(){const [rows,save]=useCompanyProfile();const row=rows[0];const [editing,setEditing]=useState(false);const [view,setView]=useState("overview");const overview=view==="overview";return <div className={styles.stack}><div className={styles.header}><div><h1>Company &amp; Brand</h1><p>Corporate information and brand identity.</p></div>{overview&&row&&<button type="button" className={styles.primary} onClick={()=>setEditing(true)}><Pencil size={16} aria-hidden="true"/>Edit Profile</button>}</div><NestedTabsContext.Provider value={1}><CompactTabs label="Company information sections" items={[{value:"overview",label:"Overview"},{value:"history",label:"History & Milestones"}]} value={view} onChange={setView}/></NestedTabsContext.Provider>{!overview&&<CompanyHistory/>}{overview&&row&&<ProfileEditor bare renderDisplay={identity} editing={editing} onEditingChange={setEditing} title="Company profile" row={row} save={x=>save([x])} fields={[field("name","Company name",true),field("tagline","Tagline"),field("description","Company introduction",true,{type:"textarea"}),field("vision","Vision",false,{type:"textarea"}),field("mission","Mission",false,{type:"textarea"}),field("promise","Brand promise",false,{type:"textarea"}),field("source","Public corporate profile URL",false,{type:"url"})]} sections={[{heading:"Company Identity",keys:["name","tagline"],column:1},{heading:"Reference",keys:["source"],column:1},{heading:"Company Introduction",keys:["description"],column:2}]} notice=""/>}
 {overview&&row&&visionItems(row).length>0&&<section className={styles.visionBlock}><div className={styles.visionGrid}>{visionItems(row).map(x=><div key={x.label} className={styles.visionItem}><h2 className={styles.visionItemLabel}>{x.label}</h2><p className={styles.visionItemText}>{x.value}</p></div>)}</div></section>}
 </div>;}
