"use client";

import { Fragment, useMemo, useState } from "react";
import { ChevronDown, FileText } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { jobDescriptions, type JobDescriptionStatus } from "@/lib/fixtures/job-descriptions";
import styles from "./page.module.css";

const statusLabel: Record<JobDescriptionStatus, string> = {
  published: "Published",
  draft: "Draft",
  archived: "Archived",
};

const statusTone: Record<JobDescriptionStatus, "success" | "attention" | "neutral"> = {
  published: "success",
  draft: "attention",
  archived: "neutral",
};

export default function JobDescriptionsPage() {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [status, setStatus] = useState<"all" | JobDescriptionStatus>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const departments = useMemo(
    () => Array.from(new Set(jobDescriptions.map((j) => j.department))).sort(),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobDescriptions
      .filter((j) => department === "all" || j.department === department)
      .filter((j) => status === "all" || j.status === status)
      .filter((j) => q === "" || j.title.toLowerCase().includes(q));
  }, [query, department, status]);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Job Descriptions</h1>
          <p className={styles.description}>
            Manage and maintain job descriptions, roles, and responsibilities across the
            organization.
          </p>
        </div>
        <button type="button" className={styles.primaryBtn} title="Not implemented yet">
          + New Job Description
        </button>
      </div>

      <div className={styles.toolbar}>
        <SearchInput value={query} onChange={setQuery} placeholder="Search job descriptions…" />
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
              <th>Job Title</th>
              <th>Department</th>
              <th>Employment Type</th>
              <th>Status</th>
              <th>Last Updated</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((job) => {
              const isExpanded = expandedId === job.id;
              return (
                <Fragment key={job.id}>
                  <tr
                    className={styles.row}
                    onClick={() => setExpandedId(isExpanded ? null : job.id)}
                  >
                    <td className={styles.strong}>{job.title}</td>
                    <td>
                      <Badge>{job.department}</Badge>
                    </td>
                    <td className={styles.muted}>{job.employmentType}</td>
                    <td>
                      <Badge tone={statusTone[job.status]}>{statusLabel[job.status]}</Badge>
                    </td>
                    <td className={styles.muted}>
                      {new Date(job.lastUpdated).toLocaleDateString("en-PH", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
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
                          <p className={styles.summary}>{job.summary}</p>

                          <div className={styles.detailColumns}>
                            <div>
                              <p className={styles.detailLabel}>Key Responsibilities</p>
                              <ul className={styles.list}>
                                {job.responsibilities.map((r) => (
                                  <li key={r}>{r}</li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <p className={styles.detailLabel}>Qualifications</p>
                              <ul className={styles.list}>
                                {job.qualifications.map((q) => (
                                  <li key={q}>{q}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <button type="button" className={styles.docBtn} title="Not implemented yet">
                            <FileText size={13} aria-hidden="true" />
                            {job.documentLabel}
                          </button>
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
          <p className={styles.empty}>No job descriptions match your filters.</p>
        )}
      </div>
    </div>
  );
}
