"use client";

import { Fragment, useMemo, useState } from "react";
import { ChevronDown, FileText } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { trainingPrograms, type TrainingStatus } from "@/lib/fixtures/training";
import styles from "./page.module.css";

const statusLabel: Record<TrainingStatus, string> = {
  active: "Active",
  scheduled: "Scheduled",
  completed: "Completed",
};

const statusTone: Record<TrainingStatus, "success" | "info" | "neutral"> = {
  active: "success",
  scheduled: "info",
  completed: "neutral",
};

export default function TrainingPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | TrainingStatus>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trainingPrograms
      .filter((p) => status === "all" || p.status === status)
      .filter((p) => q === "" || p.title.toLowerCase().includes(q));
  }, [query, status]);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Training &amp; Development</h1>
          <p className={styles.description}>
            Plan, deliver, and track employee training programs and skill development.
          </p>
        </div>
        <button type="button" className={styles.primaryBtn} title="Not implemented yet">
          + Create Training
        </button>
      </div>

      <div className={styles.toolbar}>
        <SearchInput value={query} onChange={setQuery} placeholder="Search programs…" />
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
              <th>Program</th>
              <th>Target Audience</th>
              <th>Duration / Cadence</th>
              <th>Lead Trainer</th>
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
                    <td className={styles.muted}>{p.audience}</td>
                    <td className={styles.muted}>{p.duration}</td>
                    <td className={styles.muted}>{p.leadTrainer}</td>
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
                          <FileText size={13} aria-hidden="true" />
                          {p.documentLabel}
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
          <p className={styles.empty}>No training programs match your filters.</p>
        )}
      </div>
    </div>
  );
}
