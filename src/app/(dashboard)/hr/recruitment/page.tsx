"use client";

import { useMemo, useState } from "react";
import { Briefcase, Users, CalendarClock, TriangleAlert } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { MetricCard } from "@/components/data/MetricCard";
import { AvatarStack } from "@/components/data/AvatarStack";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { jobOpenings, pipeline, type JobOpeningStatus } from "@/lib/fixtures/recruitment";
import styles from "./page.module.css";

const statusLabel: Record<JobOpeningStatus, string> = {
  open: "Open",
  "on-hold": "On Hold",
  closed: "Closed",
};

const statusTone: Record<JobOpeningStatus, "success" | "attention" | "neutral"> = {
  open: "success",
  "on-hold": "attention",
  closed: "neutral",
};

type Tab = "openings" | "pipeline";

export default function RecruitmentPage() {
  const [tab, setTab] = useState<Tab>("openings");
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [status, setStatus] = useState<"all" | JobOpeningStatus>("all");

  const departments = useMemo(
    () => Array.from(new Set(jobOpenings.map((j) => j.department))).sort(),
    [],
  );

  const totals = useMemo(
    () => ({
      open: jobOpenings.filter((j) => j.status === "open").length,
      applicants: jobOpenings.reduce((sum, j) => sum + j.applicantCount, 0),
      interviews: pipeline.find((p) => p.stage === "Interview")?.count ?? 0,
    }),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobOpenings
      .filter((j) => department === "all" || j.department === department)
      .filter((j) => status === "all" || j.status === status)
      .filter((j) => q === "" || j.title.toLowerCase().includes(q));
  }, [query, department, status]);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Recruitment</h1>
          <p className={styles.description}>
            Manage open positions and track the hiring pipeline.
          </p>
        </div>
        <button type="button" className={styles.primaryBtn} title="Not implemented yet">
          + Create Job Opening
        </button>
      </div>

      <div className={styles.metrics}>
        <MetricCard icon={Briefcase} value={totals.open} label="Open Positions" tone="success" />
        <MetricCard icon={Users} value={totals.applicants} label="Total Applicants" />
        <MetricCard icon={CalendarClock} value={totals.interviews} label="In Interview Stage" tone="attention" />
      </div>

      <div className={styles.tabs} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "openings"}
          className={`${styles.tab} ${tab === "openings" ? styles.isActive : ""}`}
          onClick={() => setTab("openings")}
        >
          Job Openings
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "pipeline"}
          className={`${styles.tab} ${tab === "pipeline" ? styles.isActive : ""}`}
          onClick={() => setTab("pipeline")}
        >
          Candidate Pipeline
        </button>
      </div>

      {tab === "openings" ? (
        <div className={styles.section}>
          <div className={styles.toolbar}>
            <SearchInput value={query} onChange={setQuery} placeholder="Search job openings…" />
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
                  <th>Job Opening</th>
                  <th>Department</th>
                  <th>Headcount</th>
                  <th>Work Setup</th>
                  <th>Applicants</th>
                  <th>Deadline</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((job) => (
                  <tr key={job.id}>
                    <td className={styles.strong}>
                      {job.title}
                      {job.urgency === "urgent" && (
                        <Badge tone="attention">Urgent</Badge>
                      )}
                    </td>
                    <td>
                      <Badge>{job.department}</Badge>
                    </td>
                    <td className={styles.muted}>{job.headcount}</td>
                    <td className={styles.muted}>{job.workSetup}</td>
                    <td className={styles.muted}>{job.applicantCount}</td>
                    <td className={styles.muted}>
                      {new Date(job.deadline).toLocaleDateString("en-PH", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td>
                      <Badge tone={statusTone[job.status]}>{statusLabel[job.status]}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filtered.length === 0 && (
              <p className={styles.empty}>No job openings match your filters.</p>
            )}
          </div>
        </div>
      ) : (
        <div className={styles.section}>
          <div className={styles.banner}>
            <TriangleAlert size={16} aria-hidden="true" />
            Candidate-stage tracking is a proposed extension, not yet confirmed with MET — shown
            here as stage counts only, not full applicant profiles.
          </div>

          <div className={styles.pipelineGrid}>
            {pipeline.map((stage) => (
              <div key={stage.stage} className={styles.stageCard}>
                <p className={styles.stageTitle}>
                  {stage.stage} <span className={styles.stageCount}>{stage.count}</span>
                </p>
                <AvatarStack people={stage.initials} max={4} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
