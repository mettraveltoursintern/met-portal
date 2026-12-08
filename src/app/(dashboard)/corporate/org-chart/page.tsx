import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { PendingAssetTile } from "@/components/data/PendingAssetTile";
import styles from "./page.module.css";

export default function OrgChartPage() {
  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div>
        <h1 className={styles.title}>Organizational Structure</h1>
        <p className={styles.description}>
          Official reporting structure of MET Travel &amp; Tours Corp.
        </p>
      </div>

      <div className={styles.chartCard}>
        <PendingAssetTile
          label="Organizational chart photo"
          caption="Awaiting official chart file from MET"
          aspectRatio="21 / 9"
        />
      </div>
    </div>
  );
}
