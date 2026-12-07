"use client";

import { useMemo, useState } from "react";
import {
  Award,
  BarChart3,
  FileText,
  GraduationCap,
  LayoutGrid,
  List,
  Monitor,
  ShieldCheck,
  TriangleAlert,
  UserPlus,
  X,
  type LucideIcon,
} from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { DonutChart } from "@/components/data/DonutChart";
import {
  trainingPrograms,
  enrollments,
  certifications,
  type TrainingStatus,
  type EnrollmentStatus,
} from "@/lib/fixtures/training";
import styles from "./page.module.css";

const statusLabel: Record<TrainingStatus, string> = {
  active: "Active",
  scheduled: "Scheduled",
  completed: "Completed",
};

const statusTone: Record<TrainingStatus, "success" | "info"> = {
  active: "success",
  scheduled: "info",
  completed: "success",
};

const enrollmentStatusLabel: Record<EnrollmentStatus, string> = {
  enrolled: "Enrolled",
  "in-progress": "In Progress",
  completed: "Completed",
};

const enrollmentStatusTone: Record<EnrollmentStatus, "success" | "attention" | "neutral"> = {
  enrolled: "neutral",
  "in-progress": "attention",
  completed: "success",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

function programTitle(programId: string) {
  return trainingPrograms.find((p) => p.id === programId)?.title ?? "—";
}

const categoryIcons: Record<string, LucideIcon> = {
  "GDS & Reservations": Monitor,
  "Onboarding & OJT": GraduationCap,
  "Compliance & Coordination": ShieldCheck,
};

type Tab = "overview" | "programs" | "enrollments" | "certifications" | "reports";
type ViewMode = "table" | "tile";

export default function TrainingPage() {
  const [tab, setTab] = useState<Tab>("overview");
  const [view, setView] = useState<ViewMode>("table");

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | TrainingStatus>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [enrollQuery, setEnrollQuery] = useState("");
  const [enrollStatus, setEnrollStatus] = useState<"all" | EnrollmentStatus>("all");

  const [certQuery, setCertQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trainingPrograms
      .filter((p) => status === "all" || p.status === status)
      .filter((p) => q === "" || p.title.toLowerCase().includes(q));
  }, [query, status]);

  const selected = trainingPrograms.find((p) => p.id === selectedId) ?? null;

  const statusCounts = useMemo(() => {
    const counts: Record<TrainingStatus, number> = { active: 0, scheduled: 0, completed: 0 };
    for (const p of trainingPrograms) counts[p.status] += 1;
    return counts;
  }, []);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of trainingPrograms) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    return Array.from(counts.entries());
  }, []);

  const filteredEnrollments = useMemo(() => {
    const q = enrollQuery.trim().toLowerCase();
    return enrollments
      .filter((e) => enrollStatus === "all" || e.status === enrollStatus)
      .filter(
        (e) =>
          q === "" ||
          e.employee.toLowerCase().includes(q) ||
          programTitle(e.programId).toLowerCase().includes(q),
      );
  }, [enrollQuery, enrollStatus]);

  const filteredCertifications = useMemo(() => {
    const q = certQuery.trim().toLowerCase();
    return certifications.filter(
      (c) =>
        q === "" ||
        c.employee.toLowerCase().includes(q) ||
        c.certificationName.toLowerCase().includes(q),
    );
  }, [certQuery]);

  const enrollmentStatusCounts = useMemo(() => {
    const counts: Record<EnrollmentStatus, number> = { enrolled: 0, "in-progress": 0, completed: 0 };
    for (const e of enrollments) counts[e.status] += 1;
    return counts;
  }, []);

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
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryBtn} title="Not implemented yet">
            Export
          </button>
          <button type="button" className={styles.primaryBtn} title="Not implemented yet">
            + Create Training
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
          className={`${styles.tab} ${tab === "programs" ? styles.isActive : ""}`}
          onClick={() => setTab("programs")}
        >
          <FileText size={15} aria-hidden="true" /> Training Programs
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "enrollments" ? styles.isActive : ""}`}
          onClick={() => setTab("enrollments")}
        >
          <UserPlus size={15} aria-hidden="true" /> Enrollments
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "certifications" ? styles.isActive : ""}`}
          onClick={() => setTab("certifications")}
        >
          <Award size={15} aria-hidden="true" /> Certifications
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
        <div className={styles.overviewGrid}>
          <div className={styles.overviewCard}>
            <h2 className={styles.cardTitle}>Training Status</h2>
            <DonutChart
              centerLabel="Programs"
              centerValue={`${trainingPrograms.length}`}
              segments={[
                { label: "Active", value: statusCounts.active, color: "var(--success)" },
                { label: "Scheduled", value: statusCounts.scheduled, color: "var(--info)" },
                { label: "Completed", value: statusCounts.completed, color: "var(--text-muted)" },
              ]}
            />
          </div>

          <div className={styles.overviewCard}>
            <h2 className={styles.cardTitle}>Training by Category</h2>
            <div className={styles.categoryList}>
              {categoryCounts.map(([category, count]) => (
                <div key={category} className={styles.categoryRow}>
                  <span className={styles.categoryLabel}>{category}</span>
                  <div className={styles.categoryBarTrack}>
                    <div
                      className={styles.categoryBarFill}
                      style={{ width: `${(count / trainingPrograms.length) * 100}%` }}
                    />
                  </div>
                  <span className={styles.categoryCount}>{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "programs" && (
        <>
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
            <div className={styles.viewToggle} role="group" aria-label="Switch view">
              <button
                type="button"
                className={`${styles.viewBtn} ${view === "table" ? styles.viewBtnActive : ""}`}
                onClick={() => setView("table")}
                aria-label="Table view"
                aria-pressed={view === "table"}
              >
                <List size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`${styles.viewBtn} ${view === "tile" ? styles.viewBtnActive : ""}`}
                onClick={() => setView("tile")}
                aria-label="Tile view"
                aria-pressed={view === "tile"}
              >
                <LayoutGrid size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className={styles.content}>
            <div className={styles.main}>
              {view === "table" ? (
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Program</th>
                        <th>Category</th>
                        <th>Format</th>
                        <th>Lead Trainer</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((p) => (
                        <tr
                          key={p.id}
                          className={`${styles.row} ${selectedId === p.id ? styles.rowSelected : ""}`}
                          onClick={() => setSelectedId(p.id)}
                        >
                          <td className={styles.strong}>{p.title}</td>
                          <td className={styles.muted}>{p.category}</td>
                          <td className={styles.muted}>{p.format}</td>
                          <td className={styles.muted}>{p.leadTrainer}</td>
                          <td>
                            <Badge tone={statusTone[p.status]}>{statusLabel[p.status]}</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filtered.length === 0 && (
                    <p className={styles.empty}>No training programs match your filters.</p>
                  )}
                </div>
              ) : (
                <div className={styles.cardGrid}>
                  {filtered.map((p) => {
                    const Icon = categoryIcons[p.category] ?? GraduationCap;
                    return (
                      <article
                        key={p.id}
                        className={`${styles.card} ${selectedId === p.id ? styles.cardSelected : ""}`}
                        onClick={() => setSelectedId(p.id)}
                      >
                        <div className={styles.cardThumb}>
                          <Icon size={28} aria-hidden="true" />
                        </div>
                        <div className={styles.cardBody}>
                          <div className={styles.cardTopRow}>
                            <Badge>{p.category}</Badge>
                            <Badge tone={statusTone[p.status]}>{statusLabel[p.status]}</Badge>
                          </div>
                          <h3 className={styles.cardTitle}>{p.title}</h3>
                          <p className={styles.cardSummary}>{p.leadTrainer}</p>
                          <div className={styles.cardMeta}>
                            <span>{p.format}</span>
                            <span>{p.audience}</span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                  {filtered.length === 0 && (
                    <p className={styles.empty}>No training programs match your filters.</p>
                  )}
                </div>
              )}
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
                  <div className={styles.panelName}>{selected.title}</div>
                  <div className={styles.panelMeta}>{selected.audience}</div>
                  <Badge tone={statusTone[selected.status]}>{statusLabel[selected.status]}</Badge>
                </div>

                <div className={styles.panelSection}>
                  <dl className={styles.panelFields}>
                    <div>
                      <dt>Category</dt>
                      <dd>{selected.category}</dd>
                    </div>
                    <div>
                      <dt>Format</dt>
                      <dd>{selected.format}</dd>
                    </div>
                    <div>
                      <dt>Duration / Cadence</dt>
                      <dd>{selected.duration}</dd>
                    </div>
                    <div>
                      <dt>Lead Trainer</dt>
                      <dd>{selected.leadTrainer}</dd>
                    </div>
                  </dl>
                </div>

                <button type="button" className={styles.docBtn} title="Not implemented yet">
                  <FileText size={13} aria-hidden="true" />
                  {selected.documentLabel}
                </button>

                <div className={styles.panelActions}>
                  <button type="button" className={styles.panelPrimaryBtn} title="Not implemented yet">
                    Edit Program
                  </button>
                  <button type="button" className={styles.panelDangerBtn} title="Not implemented yet">
                    Archive
                  </button>
                </div>
              </aside>
            )}
          </div>
        </>
      )}

      {tab === "enrollments" && (
        <>
          <div className={styles.banner}>
            <TriangleAlert size={16} aria-hidden="true" />
            Enrollment tracking is a proposed extension, not yet confirmed with MET — shown here
            with illustrative placeholder data only.
          </div>

          <div className={styles.toolbar}>
            <SearchInput
              value={enrollQuery}
              onChange={setEnrollQuery}
              placeholder="Search employee or program…"
            />
            <FilterSelect
              value={enrollStatus}
              onChange={(v) => setEnrollStatus(v as typeof enrollStatus)}
              label="Filter by status"
            >
              <option value="all">All Statuses</option>
              {Object.entries(enrollmentStatusLabel).map(([value, label]) => (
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
                  <th>Program</th>
                  <th>Enrolled On</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredEnrollments.map((e) => (
                  <tr key={e.id}>
                    <td className={styles.strong}>{e.employee}</td>
                    <td>
                      <Badge>{e.department}</Badge>
                    </td>
                    <td className={styles.muted}>{programTitle(e.programId)}</td>
                    <td className={styles.muted}>{formatDate(e.enrolledOn)}</td>
                    <td>
                      <Badge tone={enrollmentStatusTone[e.status]}>
                        {enrollmentStatusLabel[e.status]}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredEnrollments.length === 0 && (
              <p className={styles.empty}>No enrollments match your filters.</p>
            )}
          </div>
        </>
      )}

      {tab === "certifications" && (
        <>
          <div className={styles.banner}>
            <TriangleAlert size={16} aria-hidden="true" />
            Certification records are a proposed extension, not yet confirmed with MET — shown
            here with illustrative placeholder data only.
          </div>

          <div className={styles.toolbar}>
            <SearchInput
              value={certQuery}
              onChange={setCertQuery}
              placeholder="Search employee or certification…"
            />
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Certification</th>
                  <th>Program</th>
                  <th>Issued On</th>
                  <th>Expires On</th>
                </tr>
              </thead>
              <tbody>
                {filteredCertifications.map((c) => (
                  <tr key={c.id}>
                    <td className={styles.strong}>{c.employee}</td>
                    <td className={styles.muted}>{c.certificationName}</td>
                    <td className={styles.muted}>{programTitle(c.programId)}</td>
                    <td className={styles.muted}>{formatDate(c.issuedOn)}</td>
                    <td className={styles.muted}>{c.expiresOn ? formatDate(c.expiresOn) : "No expiry"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredCertifications.length === 0 && (
              <p className={styles.empty}>No certifications match your search.</p>
            )}
          </div>
        </>
      )}

      {tab === "reports" && (
        <div className={styles.reportsStack}>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Programs</th>
                </tr>
              </thead>
              <tbody>
                {categoryCounts.map(([category, count]) => (
                  <tr key={category}>
                    <td className={styles.strong}>{category}</td>
                    <td className={styles.muted}>{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.banner}>
            <TriangleAlert size={16} aria-hidden="true" />
            The enrollment breakdown below is derived from the illustrative Enrollments tab, not
            confirmed MET records.
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Enrollment Status</th>
                  <th>Count</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(enrollmentStatusCounts).map(([key, count]) => (
                  <tr key={key}>
                    <td className={styles.strong}>
                      {enrollmentStatusLabel[key as EnrollmentStatus]}
                    </td>
                    <td className={styles.muted}>{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
