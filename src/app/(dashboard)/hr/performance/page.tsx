"use client";

import { exportFinanceCsv } from "@/lib/demo/finance";
import { useMemo, useState } from "react";
import { BarChart3, Calendar, Target, Layers, LayoutGrid, X } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { DonutChart } from "@/components/data/DonutChart";
import {
  performanceReviews,
  reviewCycles,
  type ReviewStatus,
  type ReviewCycleStatus,
  type GoalStatus,
} from "@/lib/fixtures/performance";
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

const ratingTone: Record<string, "success" | "info" | "attention"> = {
  Exceeds: "success",
  Meets: "info",
  "Needs Improvement": "attention",
  "Below Expectations": "attention",
};

const cycleStatusLabel: Record<ReviewCycleStatus, string> = {
  upcoming: "Upcoming",
  planned: "Planned",
  active: "Active",
  completed: "Completed",
};

const cycleStatusTone: Record<ReviewCycleStatus, "success" | "attention" | "neutral" | "info"> = {
  upcoming: "info",
  planned: "neutral",
  active: "attention",
  completed: "success",
};

const goalStatusLabel: Record<GoalStatus, string> = {
  "on-track": "On Track",
  completed: "Completed",
  "at-risk": "At Risk",
};

const goalStatusTone: Record<GoalStatus, "success" | "attention" | "neutral"> = {
  "on-track": "neutral",
  completed: "success",
  "at-risk": "attention",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

function formatRange(startIso: string, endIso: string) {
  if (startIso === endIso) return formatDate(startIso);
  return `${formatDate(startIso)} – ${formatDate(endIso)}`;
}

type Tab = "overview" | "cycles" | "goals" | "development" | "reports";

export default function PerformancePage() {
  const [tab, setTab] = useState<Tab>("overview");
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [status, setStatus] = useState<"all" | ReviewStatus>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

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

  const selected = performanceReviews.find((r) => r.id === selectedId) ?? null;

  const distribution = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of performanceReviews) {
      if (!r.rating) continue;
      counts[r.rating] = (counts[r.rating] ?? 0) + 1;
    }
    return counts;
  }, []);

  const evaluatedCount = performanceReviews.filter((r) => r.score !== null).length;

  const allGoals = useMemo(
    () =>
      performanceReviews.flatMap((r) =>
        r.goals.map((g) => ({ ...g, employee: r.employee, reviewPeriod: r.reviewPeriod })),
      ),
    [],
  );

  const departmentReport = useMemo(() => {
    const byDept = new Map<string, { total: number; sum: number }>();
    for (const r of performanceReviews) {
      if (r.score === null) continue;
      const entry = byDept.get(r.department) ?? { total: 0, sum: 0 };
      entry.total += 1;
      entry.sum += r.score;
      byDept.set(r.department, entry);
    }
    return Array.from(byDept.entries()).map(([dept, { total, sum }]) => ({
      department: dept,
      avgScore: (sum / total).toFixed(2),
      count: total,
    }));
  }, []);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Performance</h1>
          <p className={styles.description}>
            Track employee performance, run evaluations, and manage performance goals.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryBtn} onClick={()=>exportFinanceCsv("demo-performance.csv",[["Employee","Department","Period","Status","Score"],...filtered.map(r=>[r.employee,r.department,r.reviewPeriod,r.status,r.score??""])])}>
            Export
          </button>
          <button type="button" disabled className={styles.primaryBtn} title="Deferred until performance review requirements are confirmed">
            + Start Review Cycle
          </button>
        </div>
      </div>

      <div className={styles.tabs} role="tablist">
        <button
          type="button"
          className={`${styles.tab} ${tab === "overview" ? styles.isActive : ""}`}
          onClick={() => setTab("overview")}
        >
          <LayoutGrid size={15} aria-hidden="true" /> Overview
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "cycles" ? styles.isActive : ""}`}
          onClick={() => setTab("cycles")}
        >
          <Calendar size={15} aria-hidden="true" /> Review Cycles
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "goals" ? styles.isActive : ""}`}
          onClick={() => setTab("goals")}
        >
          <Target size={15} aria-hidden="true" /> Goals &amp; OKRs
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "development" ? styles.isActive : ""}`}
          onClick={() => setTab("development")}
        >
          <Layers size={15} aria-hidden="true" /> Development Plans
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "reports" ? styles.isActive : ""}`}
          onClick={() => setTab("reports")}
        >
          <BarChart3 size={15} aria-hidden="true" /> Reports
        </button>
      </div>

      {tab === "overview" && (
        <>
          <div className={styles.distributionCard}>
            <h2 className={styles.cardTitle}>Performance Distribution</h2>
            <DonutChart
              centerLabel="Employees"
              centerValue={`${evaluatedCount}`}
              segments={[
                { label: "Exceeds Expectations", value: distribution.Exceeds ?? 0, color: "var(--success)" },
                { label: "Meets Expectations", value: distribution.Meets ?? 0, color: "var(--brand-aqua-teal)" },
                {
                  label: "Needs Improvement",
                  value: distribution["Needs Improvement"] ?? 0,
                  color: "var(--attention)",
                },
                {
                  label: "Below Expectations",
                  value: distribution["Below Expectations"] ?? 0,
                  color: "var(--brand-action)",
                },
              ]}
            />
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

          <div className={styles.content}>
            <div className={styles.main}>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Department</th>
                      <th>Review Period</th>
                      <th>Score</th>
                      <th>Rating</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((r) => (
                      <tr
                        key={r.id}
                        className={`${styles.row} ${selectedId === r.id ? styles.rowSelected : ""}`}
                        onClick={() => setSelectedId(r.id)}
                      >
                        <td className={styles.strong}>{r.employee}</td>
                        <td>
                          <Badge>{r.department}</Badge>
                        </td>
                        <td className={styles.muted}>{r.reviewPeriod}</td>
                        <td className={styles.muted}>{r.score !== null ? r.score.toFixed(2) : "—"}</td>
                        <td>
                          {r.rating ? (
                            <Badge tone={ratingTone[r.rating]}>{r.rating}</Badge>
                          ) : (
                            <span className={styles.muted}>—</span>
                          )}
                        </td>
                        <td>
                          <Badge tone={statusTone[r.status]}>{statusLabel[r.status]}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && (
                  <p className={styles.empty}>No reviews match your filters.</p>
                )}
              </div>
            </div>

            {selected && (
              <aside className={styles.panel}>
                <button
                  type="button"
                  className={styles.panelClose}
                  onClick={() => setSelectedId(null)}
                  aria-label="Close panel"
                >
                  <X size={16} aria-hidden="true" />
                </button>

                <div className={styles.panelHead}>
                  <div className={styles.panelName}>{selected.employee}</div>
                  <div className={styles.panelMeta}>{selected.department}</div>
                  <div className={styles.panelScoreRow}>
                    {selected.score !== null && (
                      <span className={styles.panelScore}>{selected.score.toFixed(2)} / 5</span>
                    )}
                    {selected.rating && (
                      <Badge tone={ratingTone[selected.rating]}>{selected.rating}</Badge>
                    )}
                  </div>
                  <Badge tone={statusTone[selected.status]}>{statusLabel[selected.status]}</Badge>
                </div>

                <div className={styles.panelSection}>
                  <span className={styles.panelSectionTitle}>Review Period</span>
                  <p className={styles.panelSummary}>{selected.reviewPeriod}</p>
                </div>

                {selected.goals.length > 0 && (
                  <div className={styles.panelSection}>
                    <span className={styles.panelSectionTitle}>Goals</span>
                    <ul className={styles.panelGoalList}>
                      {selected.goals.map((g) => (
                        <li key={g.text}>
                          <span>{g.text}</span>
                          <Badge tone={goalStatusTone[g.status]}>{goalStatusLabel[g.status]}</Badge>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className={styles.panelSection}>
                  <span className={styles.panelSectionTitle}>Development Notes</span>
                  <p className={styles.panelSummary}>{selected.developmentNotes}</p>
                </div>
              </aside>
            )}
          </div>
        </>
      )}

      {tab === "cycles" && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Cycle</th>
                <th>Date Range</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {reviewCycles.map((c) => (
                <tr key={c.id}>
                  <td className={styles.strong}>{c.title}</td>
                  <td className={styles.muted}>{formatRange(c.startDate, c.endDate)}</td>
                  <td>
                    <Badge tone={cycleStatusTone[c.status]}>{cycleStatusLabel[c.status]}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "goals" && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Goal</th>
                <th>Review Period</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {allGoals.map((g, i) => (
                <tr key={`${g.employee}-${i}`}>
                  <td className={styles.strong}>{g.employee}</td>
                  <td className={styles.muted}>{g.text}</td>
                  <td className={styles.muted}>{g.reviewPeriod}</td>
                  <td>
                    <Badge tone={goalStatusTone[g.status]}>{goalStatusLabel[g.status]}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {allGoals.length === 0 && <p className={styles.empty}>No goals recorded.</p>}
        </div>
      )}

      {tab === "development" && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Review Period</th>
                <th>Development Notes</th>
              </tr>
            </thead>
            <tbody>
              {performanceReviews.map((r) => (
                <tr key={r.id}>
                  <td className={styles.strong}>{r.employee}</td>
                  <td>
                    <Badge>{r.department}</Badge>
                  </td>
                  <td className={styles.muted}>{r.reviewPeriod}</td>
                  <td className={styles.muted}>{r.developmentNotes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "reports" && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Department</th>
                <th>Avg. Score</th>
                <th>Employees Evaluated</th>
              </tr>
            </thead>
            <tbody>
              {departmentReport.map((row) => (
                <tr key={row.department}>
                  <td className={styles.strong}>{row.department}</td>
                  <td className={styles.muted}>{row.avgScore} / 5</td>
                  <td className={styles.muted}>{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={styles.reportNote}>
            Based on the {performanceReviews[0]?.reviewPeriod} cycle shown in the Overview tab —
            not a cumulative multi-cycle report.
          </p>
        </div>
      )}
    </div>
  );
}
