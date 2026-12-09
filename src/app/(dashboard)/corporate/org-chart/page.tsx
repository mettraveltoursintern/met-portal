"use client";
import {Breadcrumb} from "@/components/shell/Breadcrumb";
import {PendingAssetTile} from "@/components/data/PendingAssetTile";
import styles from "@/components/data/OperationalDraft.module.css";
export default function Page(){
return <div className={styles.stack}><Breadcrumb/><div className={styles.header}><div><h1>Organizational Chart</h1><p>Reporting lines and team structure across MET Travel &amp; Tours.</p></div></div><section className={styles.panel}><PendingAssetTile hideCaption label="MET Travel & Tours organizational chart" aspectRatio="2 / 1"/></section></div>;
}
