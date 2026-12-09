"use client";
import {Breadcrumb} from "@/components/shell/Breadcrumb";
import {PendingAssetTile} from "@/components/data/PendingAssetTile";
import styles from "@/components/data/OperationalDraft.module.css";
export default function Page(){
return <div className={styles.stack}><Breadcrumb/><div className={styles.header}><div><h1>Organizational Chart</h1><p>The complete organizational chart is maintained as a single reference image, not individual position cards.</p></div></div><p className={styles.notice}>The organizational chart awaits the official image from MET.</p><section className={styles.panel}><PendingAssetTile label="MET Travel & Tours organizational chart" caption="Awaiting the official chart image from MET" aspectRatio="2 / 1"/></section></div>;
}
