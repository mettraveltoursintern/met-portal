"use client";
import {PH_REGIONS} from "@/lib/form-options";
import {useState} from "react";
import {field} from "@/components/data/HrTools";
import {ProfileEditor} from "@/components/data/ProfileEditor";
import {safeExternalUrl} from "@/lib/demo/records";
import {opts,type DemoRow} from "@/components/data/DemoRegister";
import {useHq} from "@/lib/demo/corporate";
import styles from "@/components/data/OperationalDraft.module.css";
import {Mail,MapPin,Pencil,Phone} from "lucide-react";
import hq from "./hq.module.css";
const HQ_MAP_EMBED="https://www.google.com/maps?q=MET+TRAVEL+AND+TOURS&kgmid=/g/11s2y262lb&z=17&output=embed";
const HQ_SOCIAL_DEFAULTS={instagram:"https://instagram.com/met_holidays",tiktok:"https://www.tiktok.com/met_holidays"};
const socialIcons:Record<string,React.ReactNode>={
facebook:<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-8h2.7l.5-3.2h-3.2V7.7c0-.9.3-1.5 1.6-1.5h1.7V3.3c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.5H7.3V13h2.7v8h3.5z"/></svg>,
instagram:<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor"/></svg>,
tiktok:<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 3c.3 2.4 1.8 4 4 4.2v3.1a7.4 7.4 0 01-4-1.2v6.2a5.6 5.6 0 11-5.6-5.6c.3 0 .6 0 .9.1v3.2a2.5 2.5 0 101.6 2.3V3h3.1z"/></svg>,
};
function SocialLinks({row}:{row:DemoRow}){const items=[{id:"facebook",label:"Facebook",url:safeExternalUrl(row.social||"")},{id:"instagram",label:"Instagram",url:safeExternalUrl(row.instagram||"")},{id:"tiktok",label:"TikTok",url:safeExternalUrl(row.tiktok||"")}];return <div className={hq.socials}>{items.map(x=>x.url?<a key={x.id} className={hq.social} href={x.url} target="_blank" rel="noopener noreferrer" aria-label={"MET Travel & Tours on "+x.label}>{socialIcons[x.id]}</a>:<span key={x.id} className={`${hq.social} ${hq.socialOff}`} title={x.label+" — add the link in Edit details"}>{socialIcons[x.id]}</span>)}</div>;}
const intl=(v:string)=>/^0\d/.test(v)?"+63 "+v.slice(1).trim():v;
const lines=(v:string)=>(v||"").split("\n").map(x=>x.trim()).filter(Boolean);
function Row({icon,label,children}:{icon:React.ReactNode;label:string;children:React.ReactNode}){return <div className={hq.row}><span className={hq.icon} aria-hidden="true">{icon}</span><div><dt>{label}</dt><dd>{children}</dd></div></div>;}
function hqDisplay(row:DemoRow){const address=row.address||"";const photo=safeExternalUrl(row.photo||"");const phones=lines(row.phones).map(intl),emails=lines(row.emails);return <div className={hq.panel}>
<div className={hq.info}>
<h2>Our headquarters</h2>
{row.region&&<p className={hq.region}>{row.region}</p>}
<dl className={hq.rows}>
<Row icon={<MapPin size={17}/>} label="Address">{address||"Not supplied"}</Row>
<Row icon={<Phone size={17}/>} label="Phone">{phones.length?phones.map(x=><a key={x} href={"tel:"+x.replace(/[^\d+]/g,"")}>{x}</a>):"Not supplied"}</Row>
<Row icon={<Mail size={17}/>} label="Email">{emails.length?emails.map(x=><a key={x} href={"mailto:"+x}>{x}</a>):"Not supplied"}</Row>
</dl>
<div className={hq.follow}><SocialLinks row={row}/>{photo&&<a className={hq.photo} href={photo} target="_blank" rel="noopener noreferrer">Office photo</a>}</div>
</div>
<div className={hq.map}><iframe title="Map of MET Travel & Tours Clark headquarters" src={HQ_MAP_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/></div>
</div>;}
function HQ({editing,onEditingChange}:{editing:boolean;onEditingChange:(open:boolean)=>void}){const [rows,save]=useHq();return <>{rows[0]&&<ProfileEditor bare title="Headquarters details" editing={editing} onEditingChange={onEditingChange} renderDisplay={hqDisplay} row={{...HQ_SOCIAL_DEFAULTS,...rows[0]}} save={x=>save([x])} fields={[field("address","Office address",true,{type:"textarea"}),field("region","Region",false,{options:opts(PH_REGIONS)}),field("phones","Public office phones",false,{type:"list",item:"tel",placeholder:"+63 900 000 0000"}),field("emails","Public office emails",false,{type:"list",item:"email",placeholder:"name@example.com"}),field("social","Public Facebook page",false,{type:"url"}),field("instagram","Public Instagram page",false,{type:"url"}),field("tiktok","Public TikTok page",false,{type:"url"}),field("photo","Public office photo URL",false,{type:"url"})]} notice="Initial public headquarters details are retained from the existing brand reference. Edits are local samples only; do not enter private contacts."/>}</>;}
export default function Page(){const [editing,setEditing]=useState(false);return <div className={styles.stack}><div className={styles.header}><div><h1>Clark HQ &amp; Contacts</h1><p>Headquarters location, office contact details and social pages for MET Travel &amp; Tours.</p></div><button type="button" className={styles.primary} onClick={()=>setEditing(true)}><Pencil size={16} aria-hidden="true"/>Edit details</button></div><HQ editing={editing} onEditingChange={setEditing}/></div>;}
