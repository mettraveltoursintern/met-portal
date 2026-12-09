import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { DocumentLibrary } from "@/components/data/DocumentLibrary";
import styles from "@/components/data/OperationalDraft.module.css";
export default function Page(){return <div className={styles.stack}><Breadcrumb/><DocumentLibrary/></div>;}
