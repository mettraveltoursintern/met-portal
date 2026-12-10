"use client";
import {PH_REGIONS} from "@/lib/form-options";
import {useState} from "react";
import {field} from "@/components/data/HrTools";
import {ProfileEditor} from "@/components/data/ProfileEditor";
import {safeExternalUrl} from "@/lib/demo/records";
import {opts,type DemoRow} from "@/components/data/DemoRegister";
import {useHq} from "@/lib/demo/corporate";
import {Breadcrumb} from "@/components/shell/Breadcrumb";
import styles from "@/components/data/OperationalDraft.module.css";
const HQ_MAP_EMBED="https://www.google.com/maps?q=MET+TRAVEL+AND+TOURS&kgmid=/g/11s2y262lb&z=17&output=embed";
const HQ_SOCIAL_DEFAULTS={instagram:"https://instagram.com/met_holidays",tiktok:"https://www.tiktok.com/met_holidays"};
const socialIcons:Record<string,React.ReactNode>={
facebook:<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-8h2.7l.5-3.2h-3.2V7.7c0-.9.3-1.5 1.6-1.5h1.7V3.3c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.5H7.3V13h2.7v8h3.5z"/></svg>,
instagram:<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor"/></svg>,
tiktok:<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 3c.3 2.4 1.8 4 4 4.2v3.1a7.4 7.4 0 01-4-1.2v6.2a5.6 5.6 0 11-5.6-5.6c.3 0 .6 0 .9.1v3.2a2.5 2.5 0 101.6 2.3V3h3.1z"/></svg>,
};
function SocialLinks({row}:{row:DemoRow}){const items=[{id:"facebook",label:"Facebook",url:safeExternalUrl(row.social||"")},{id:"instagram",label:"Instagram",url:safeExternalUrl(row.instagram||"")},{id:"tiktok",label:"TikTok",url:safeExternalUrl(row.tiktok||"")}];return <div className={styles.hqSocials}>{items.map(x=>x.url?<a key={x.id} className={styles.hqSocial} href={x.url} target="_blank" rel="noopener noreferrer" aria-label={"MET Travel & Tours on "+x.label} title={x.label}>{socialIcons[x.id]}</a>:<span key={x.id} className={`${styles.hqSocial} ${styles.hqSocialOff}`} aria-label={x.label+" page not set"} title={x.label+" — add the link in Edit details"}>{socialIcons[x.id]}</span>)}</div>;}
const intl=(v:string)=>/^0\d/.test(v)?"+63 "+v.slice(1).trim():v;
const lines=(v:string)=>(v||"").split("\n").map(x=>x.trim()).filter(Boolean);
function hqDisplay(row:DemoRow){const address=row.address||"";const photo=safeExternalUrl(row.photo||"");const phones=lines(row.phones).map(intl),emails=lines(row.emails);return <div className={styles.hqLayout}><div className={styles.hqInfo}>
<div className={styles.hqRow}><span className={styles.profileFieldLabel}>Office address</span><p className={styles.profileFieldValue}>{address||"Not supplied"}</p></div>
{row.region&&<div className={styles.hqRow}><span className={styles.profileFieldLabel}>Region</span><p className={styles.profileFieldValue}>{row.region}</p></div>}
<div className={styles.hqRow}><span className={styles.profileFieldLabel}>Office phones</span>{phones.length?phones.map(x=><p key={x} className={styles.profileFieldValue}><a className={styles.hqLink} href={"tel:"+x.replace(/[^\d+]/g,"")}>{x}</a></p>):<p className={styles.profileFieldValue}>Not supplied</p>}</div>
<div className={styles.hqRow}><span className={styles.profileFieldLabel}>Office emails</span>{emails.length?emails.map(x=><p key={x} className={styles.profileFieldValue}><a className={styles.hqLink} href={"mailto:"+x}>{x}</a></p>):<p className={styles.profileFieldValue}>Not supplied</p>}</div>
<div className={styles.hqRow}><span className={styles.profileFieldLabel}>Social pages</span><SocialLinks row={row}/></div>
{photo&&<div className={styles.hqRow}><span className={styles.profileFieldLabel}>Office photo</span><p className={styles.profileFieldValue}><a className={styles.hqLink} href={photo} target="_blank" rel="noopener noreferrer">Open photo</a></p></div>}
</div><div className={styles.hqMapWrap}><div className={styles.hqMap}><iframe title="Map of MET Travel & Tours Clark headquarters" src={HQ_MAP_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/></div></div></div>;}
function HQ({editing,onEditingChange}:{editing:boolean;onEditingChange:(open:boolean)=>void}){const [rows,save]=useHq();return <>{rows[0]&&<ProfileEditor bare title="Headquarters details" editing={editing} onEditingChange={onEditingChange} renderDisplay={hqDisplay} row={{...HQ_SOCIAL_DEFAULTS,...rows[0]}} save={x=>save([x])} fields={[field("address","Office address",true,{type:"textarea"}),field("region","Region",false,{options:opts(PH_REGIONS)}),field("phones","Public office phones (one per line)",false,{type:"textarea"}),field("emails","Public office emails (one per line)",false,{type:"textarea"}),field("social","Public Facebook page",false,{type:"url"}),field("instagram","Public Instagram page",false,{type:"url"}),field("tiktok","Public TikTok page",false,{type:"url"}),field("photo","Public office photo URL",false,{type:"url"})]} notice="Initial public headquarters details are retained from the existing brand reference. Edits are local samples only; do not enter private contacts."/>}</>;}
export default function Page(){const [editing,setEditing]=useState(false);return <div className={styles.stack}><Breadcrumb/><div className={styles.header}><div><h1>Clark HQ &amp; Contacts</h1><p>Headquarters location, office contact details and social pages for MET Travel &amp; Tours.</p></div><button type="button" className={styles.primary} onClick={()=>setEditing(true)}>Edit details</button></div><HQ editing={editing} onEditingChange={setEditing}/></div>;}
