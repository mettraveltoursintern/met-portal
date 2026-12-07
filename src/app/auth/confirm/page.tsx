import { confirmInvite } from "@/lib/auth/actions";
import styles from "../../login/auth.module.css";
export const metadata={referrer:"no-referrer"};
export default async function Confirm({searchParams}:{searchParams:Promise<{token_hash?:string}>}){
 const {token_hash}=await searchParams;
 return <main className={styles.screen}><section className={styles.card}><p className={styles.brand}>MET PORTAL</p><h1>Accept your invitation</h1><p className={styles.muted}>Confirm to activate your invited account and choose your password.</p><form action={confirmInvite}><input type="hidden" name="token_hash" value={typeof token_hash==="string"?token_hash:""}/><button disabled={!token_hash}>Accept invitation</button></form></section></main>;
}
