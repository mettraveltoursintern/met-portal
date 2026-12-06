"use client";

import { Fragment, useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { performanceReviews, type ReviewStatus } from "@/lib/fixtures/performance";
import styles from "./page.module.css";

const statusLabel: Record<ReviewStatus, string> = {
  completed: "Completed",
  "in-progress": "In Progress",
  "not-started": "Not Started",
};

const statusTone: Record<ReviewStatus, "success" | "attention" | "neutral"> = {
  completed: "success",
  "in-progress": "attention",
  "not-started": "neutral",
};

export default function PerformancePage() {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [status, setStatus] = useState<"all" | ReviewStatus>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const departments = useMemo(
    () => Array.from(new Set(performanceReviews.map((r) => r.department))).sort(),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return performanceReviews
      .filter((r) => department === "all" || r.department === department)
      .filter((r) => status === "all" || r.status === status)
      .filter((r) => q === "" || r.employee.toLowerCase().includes(q));
  }, [query, department, status]);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Performance</h1>
          <p className={styles.description}>
            Track employee performance reviews, goals, and development plans.
          </p>
        </div>
        <button type="button" className={styles.primaryBtn} title="Not implemented yet">
          + Start Review Cycle
        </button>
      </div>

      <div className={styles.toolbar}>
        <SearchInput value={query} onChange={setQuery} placeholder="Search employee…" />
        <FilterSelect value={department} onChange={setDepartment} label="Filter by department">
          <option value="all">All Departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          value={status}
          onChange={(v) => setStatus(v as typeof status)}
          label="Filter by status"
        >
          <option value="all">All Statuses</option>
          {Object.entries(statusLabel).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </FilterSelect>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Department</th>
              <th>Review Period</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => {
              const isExpanded = expandedId === r.id;
              return (
                <Fragment key={r.id}>
                  <tr
                    className={styles.row}
                    onClick={() => setExpandedId(isExpanded ? null : r.id)}
                  >
                    <td className={styles.strong}>{r.employee}</td>
                    <td>
                      <Badge>{r.department}</Badge>
                    </td>
                    <td className={styles.muted}>{r.reviewPeriod}</td>
                    <td>
                      <Badge tone={statusTone[r.status]}>{statusLabel[r.status]}</Badge>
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
                      <td colSpan={5}>
                        <div className={styles.detail}>
                          {r.score !== null && (
                            <p>
                              <strong>Score:</strong> {r.score.toFixed(2)} / 5
                            </p>
                          )}
                          {r.goals.length > 0 && (
                            <div>
                              <p className={styles.detailLabel}>Goals</p>
                              <ul className={styles.list}>
                                {r.goals.map((g) => (
                                  <li key={g}>{g}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          <p className={styles.notes}>{r.developmentNotes}</p>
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
          <p className={styles.empty}>No reviews match your filters.</p>
        )}
      </div>
    </div>
  );
}
