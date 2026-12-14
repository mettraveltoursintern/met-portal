import { DocumentLibrary } from "@/components/data/DocumentLibrary";
import { ScannerDemoLauncher } from "@/components/document-scanner/DocumentScanner";
import styles from "@/components/data/OperationalDraft.module.css";
export default function Page(){return <div className={styles.stack}><ScannerDemoLauncher/><DocumentLibrary/></div>;}
