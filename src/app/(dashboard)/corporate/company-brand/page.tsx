"use client";
import Link from "next/link";
import {Breadcrumb} from "@/components/shell/Breadcrumb";
import {ProfileEditor} from "@/components/data/ProfileEditor";
import {DocumentLibrary} from "@/components/data/DocumentLibrary";
import {field} from "@/components/data/HrTools";
import {useCompanyProfile} from "@/lib/demo/corporate";
import styles from "@/components/data/OperationalDraft.module.css";
export default function Page(){const [rows,save]=useCompanyProfile();const row=rows[0];return <div className={styles.stack}><Breadcrumb/><div className={styles.header}><div><h1>Company &amp; Brand</h1><p>Corporate information and reference documents.</p></div><Link className={styles.button} href="/services/brand">Brand guidelines</Link></div>{row&&<ProfileEditor title="Company profile" row={row} save={x=>save([x])} fields={[field("name","Company name",true),field("tagline","Tagline"),field("description","Company introduction",true,{type:"textarea"}),field("vision","Vision",false,{type:"textarea"}),field("mission","Mission",false,{type:"textarea"}),field("promise","Brand promise",false,{type:"textarea"}),field("source","Public corporate profile URL",false,{type:"url"})]} notice="Browser-local review profile. Initial introduction and tagline are illustrative; missing mission and vision intentionally blank until MET confirms their official wording. See accreditation register for sample permits, not verified credentials."/>}<DocumentLibrary initialModule="Corporate"/></div>;}
