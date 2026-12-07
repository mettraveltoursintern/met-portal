import { logout } from "@/lib/auth/actions";
import Link from "next/link";
import styles from "../login/auth.module.css";
export default function Access(){return <main className={styles.screen}><section className={styles.card}><p className={styles.brand}>MET PORTAL</p><h1>No workspace access</h1><p className={styles.muted}>Your account has no active organization membership, or the workspace is temporarily unavailable. Ask your organization owner to add or reactivate your account.</p><Link href="/">Retry access</Link><form action={logout}><button>Sign out</button></form></section></main>;}
