import { Download, Pencil } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { OrgChartNode } from "@/components/data/OrgChartNode";
import { buildOrgTree } from "@/lib/org-chart";
import { orgPositions } from "@/lib/fixtures/org-chart";
import styles from "./page.module.css";

export default function OrgChartPage() {
  const roots = buildOrgTree(orgPositions);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Organizational Structure</h1>
          <p className={styles.description}>
            Official reporting structure of MET Travel &amp; Tours Corp.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryBtn} title="Not implemented yet">
            <Download size={15} aria-hidden="true" />
            Export PDF
          </button>
          <button type="button" className={styles.primaryBtn} title="Not implemented yet">
            <Pencil size={15} aria-hidden="true" />
            Update Chart
          </button>
        </div>
      </div>

      <div className={styles.chartCard}>
        <ul className={styles.tree}>
          {roots.map((root) => (
            <OrgChartNode key={root.id} node={root} />
          ))}
        </ul>
      </div>
    </div>
  );
}
