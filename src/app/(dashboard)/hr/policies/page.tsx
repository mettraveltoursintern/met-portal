"use client";

import { Fragment, useMemo, useState } from "react";
import { ChevronDown, FileText } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { policies, type PolicyStatus } from "@/lib/fixtures/policies";
import styles from "./page.module.css";

const statusLabel: Record<PolicyStatus, string> = {
  published: "Published",
  draft: "Draft",
  "under-review": "Under Review",
};

const statusTone: Record<PolicyStatus, "success" | "attention" | "neutral"> = {
  published: "success",
  draft: "neutral",
  "under-review": "attention",
};

export default function PoliciesPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(policies.map((p) => p.category))).sort(),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return policies
      .filter((p) => category === "all" || p.category === category)
      .filter((p) => q === "" || p.title.toLowerCase().includes(q));
  }, [query, category]);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Company Policies</h1>
          <p className={styles.description}>
            Maintain, organize, and communicate company policies across the organization.
          </p>
        </div>
        <button type="button" className={styles.primaryBtn} title="Not implemented yet">
          + New Policy
        </button>
      </div>

      <div className={styles.toolbar}>
        <SearchInput value={query} onChange={setQuery} placeholder="Search policies…" />
        <FilterSelect value={category} onChange={setCategory} label="Filter by category">
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </FilterSelect>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Policy Title</th>
              <th>Category</th>
              <th>Version</th>
              <th>Effective Date</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const isExpanded = expandedId === p.id;
              return (
                <Fragment key={p.id}>
                  <tr
                    className={styles.row}
                    onClick={() => setExpandedId(isExpanded ? null : p.id)}
                  >
                    <td className={styles.strong}>{p.title}</td>
                    <td>
                      <Badge>{p.category}</Badge>
                    </td>
                    <td className={styles.muted}>{p.version}</td>
                    <td className={styles.muted}>
                      {new Date(p.effectiveDate).toLocaleDateString("en-PH", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td>
                      <Badge tone={statusTone[p.status]}>{statusLabel[p.status]}</Badge>
                    </td>
                    <td>
                      <ChevronDown
                        size={16}
                        className={`${styles.chevron} ${isExpanded ? styles.chevronOpen : ""}`}
                        aria-hidden="true"
                      />
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr className={styles.detailRow}>
                      <td colSpan={6}>
                        <div className={styles.detail}>
                          <p>{p.summary}</p>
                          <span className={styles.docLink}>
                            <FileText size={13} aria-hidden="true" />
                            {p.documentLabel}
                          </span>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p className={styles.empty}>No policies match your filters.</p>
        )}
      </div>
    </div>
  );
}
