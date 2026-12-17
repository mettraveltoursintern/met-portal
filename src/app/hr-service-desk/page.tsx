import type { Metadata } from "next";
import Image from "next/image";
import metLogo from "@/assets/brand/logo-pink.png";
import { Headset, ShieldCheck } from "lucide-react";
import { RequestForm } from "./RequestForm";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "HR Service Desk | MET Travels and Tours",
  description: "Submit a request or question to the MET HR Service Desk.",
};

export default function HrServiceDeskPage() {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Image src={metLogo} alt="MET Travel & Tours" className={styles.logo} priority />
          <span className={styles.divider} aria-hidden="true" />
          <span className={styles.headerTitle}>HR Service Desk</span>
          <span className={styles.headerSupport}><Headset aria-hidden="true" size={18} /> Employee support</span>
        </div>
      </header>
      <main className={styles.main}>
        <div className={styles.hero}>
          <div className={styles.heroCopy}>
            <h1>How can HR help?</h1>
            <p>Ask a question, request a document, or share a workplace concern with the HR team.</p>
            <span className={styles.access}><ShieldCheck aria-hidden="true" size={17} /> No sign-in required</span>
          </div>
          <svg className={styles.heroArt} viewBox="0 0 360 210" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="hr-desk-orb" x1="66" y1="8" x2="318" y2="214" gradientUnits="userSpaceOnUse"><stop stopColor="#ffc8df"/><stop offset="1" stopColor="#f9a5c9"/></linearGradient>
          <linearGradient id="hr-desk-paper" x1="114" y1="28" x2="240" y2="174" gradientUnits="userSpaceOnUse"><stop stopColor="white"/><stop offset="1" stopColor="#fff4f9"/></linearGradient>
        </defs>
        <circle cx="215" cy="108" r="103" fill="url(#hr-desk-orb)" opacity=".62"/>
        <circle cx="215" cy="108" r="90" stroke="#e98eb4" strokeWidth="1" strokeDasharray="3 5"/>
        <g transform="rotate(9 192 101)">
          <rect x="130" y="24" width="109" height="145" rx="14" fill="#ad3268" opacity=".12" transform="translate(3 5)"/>
          <rect x="130" y="24" width="109" height="145" rx="14" fill="url(#hr-desk-paper)" stroke="#e8a6c1" strokeWidth="1.5"/>
          <rect x="146" y="41" width="42" height="7" rx="3.5" fill="#ed3c82"/>
          <path d="M147 66h74m-74 12h66m-66 12h73m-73 12h43" stroke="#dfbfd0" strokeWidth="4" strokeLinecap="round"/>
          <rect x="146" y="118" width="30" height="25" rx="6" fill="#daf7f3"/>
          <path d="m154 130 5 5 9-11" stroke="#09877d" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/>
        </g>
        <g transform="rotate(-8 115 137)">
          <path d="M78 113a13 13 0 0 1 13-13h64a13 13 0 0 1 13 13v32a13 13 0 0 1-13 13h-33l-16 13 2-13H91a13 13 0 0 1-13-13z" fill="#078780" opacity=".14" transform="translate(2 4)"/>
          <path d="M78 113a13 13 0 0 1 13-13h64a13 13 0 0 1 13 13v32a13 13 0 0 1-13 13h-33l-16 13 2-13H91a13 13 0 0 1-13-13z" fill="#0dbab4" stroke="#079a94" strokeWidth="1.5"/>
          <circle cx="105" cy="129" r="4" fill="white"/><circle cx="123" cy="129" r="4" fill="white"/><circle cx="141" cy="129" r="4" fill="white"/>
        </g>
        <path d="M271 44v14m-7-7h14M67 76v10m-5-5h10" stroke="#c9447f" strokeWidth="2.5" strokeLinecap="round"/>
        <circle cx="289" cy="144" r="4" fill="#0dbab4"/><circle cx="105" cy="48" r="3" fill="#ed3c82"/>
      </svg>
        </div>
        <RequestForm />
      </main>
      <footer className={styles.footer}>
        <span>MET Travels and Tours · HR Service Desk</span>
        <a href="mailto:corporate.info@metholiday.ph">General contact</a>
      </footer>
    </div>
  );
}
