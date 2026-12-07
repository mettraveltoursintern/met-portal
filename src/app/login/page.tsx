import { authConfig } from "@/lib/auth/config";
import { login } from "@/lib/auth/actions";
import styles from "./auth.module.css";
export default async function Login({searchParams}:{searchParams:Promise<{message?:string}>}){
 const {message}=await searchParams;const configured=!!authConfig();
 return <main className={styles.screen}><section className={styles.card}><p className={styles.brand}>MET TRAVEL &amp; TOURS</p><h1>Welcome to MET Portal</h1><p className={styles.muted}>Sign in to your organization workspace.</p>{!configured&&<p role="status" className={styles.notice}>Authentication is not configured in this environment. Contact your administrator.</p>}{message&&<p role="status" className={styles.notice}>{message}</p>}<form action={login} className={styles.form}><label>Email address<input type="email" name="email" autoComplete="username" required disabled={!configured}/></label><label>Password<input type="password" name="password" autoComplete="current-password" required disabled={!configured}/></label><button disabled={!configured}>Sign in</button></form><p className={styles.muted}>Accounts are provided by your organization administrator. No public registration.</p></section></main>;
}
