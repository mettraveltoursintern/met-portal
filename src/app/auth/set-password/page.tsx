import { requireWorkspace } from "@/lib/auth/server";
import { setPassword } from "@/lib/auth/actions";
import styles from "../../login/auth.module.css";
export default async function Password({searchParams}:{searchParams:Promise<{message?:string}>}){
 await requireWorkspace();const {message}=await searchParams;
 return <main className={styles.screen}><section className={styles.card}><p className={styles.brand}>MET PORTAL</p><h1>Set your password</h1><p className={styles.muted}>Choose a unique password of at least 12 characters.</p>{message&&<p role="status" className={styles.notice}>{message}</p>}<form action={setPassword} className={styles.form}><label>New password<input type="password" name="password" autoComplete="new-password" required minLength={12}/></label><label>Confirm password<input type="password" name="confirmation" autoComplete="new-password" required minLength={12}/></label><button>Save password</button></form></section></main>;
}
