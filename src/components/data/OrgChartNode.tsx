import { User, UserX } from "lucide-react";
import type { OrgNode } from "@/lib/org-chart";
import styles from "./OrgChartNode.module.css";

interface OrgChartNodeProps {
  node: OrgNode;
}

export function OrgChartNode({ node }: OrgChartNodeProps) {
  const isVacant = !node.employeeName;

  return (
    <li className={styles.item}>
      <div className={`${styles.card} ${isVacant ? styles.vacant : ""}`}>
        <span className={styles.avatar} aria-hidden="true">
          {isVacant ? <UserX size={16} /> : <User size={16} />}
        </span>
        <span className={styles.text}>
          <span className={styles.name}>
            {isVacant ? "Vacant" : node.employeeName}
          </span>
          <span className={styles.titleLine}>{node.title}</span>
          <span className={styles.department}>{node.department}</span>
        </span>
      </div>

      {node.children.length > 0 && (
        <ul className={styles.children}>
          {node.children.map((child) => (
            <OrgChartNode key={child.id} node={child} />
          ))}
        </ul>
      )}
    </li>
  );
}
