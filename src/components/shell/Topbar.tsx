"use client";
import type {ReactNode} from "react";
import styles from "./Topbar.module.css";
import {ProfileMenu} from "./ProfileMenu";
import {Notifications} from "./Notifications";
import {QuickSearch} from "./QuickSearch";
export function Topbar({menu}:{menu?:ReactNode}){
 return <header className={styles.topbar}>{menu}<QuickSearch/><div className={styles.actions}><Notifications/><ProfileMenu/></div></header>;
}
