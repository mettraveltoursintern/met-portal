"use client";

import { useMemo, useState } from "react";
import {
  Briefcase,
  Calculator,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  Headphones,
  LayoutGrid,
  List,
  Megaphone,
  ShoppingCart,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { jobDescriptions, type JobDescriptionStatus } from "@/lib/fixtures/job-descriptions";
import styles from "./page.module.css";

const PAGE_SIZE = 5;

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

type QuickFilter = "all" | JobDescriptionStatus;

const quickFilters: { id: QuickFilter; label: string }[] = [
  { id: "all", label: "All Job Descriptions" },
  { id: "published", label: "Published" },
  { id: "draft", label: "Draft" },
  { id: "archived", label: "Archived" },
];

const jobVisuals: Record<string, { icon: LucideIcon; tint: string; color: string }> = {
  "travel-consultant": { icon: Briefcase, tint: "var(--brand-soft)", color: "var(--brand-action)" },
  "sourcing-specialist": { icon: Users, tint: "var(--brand-blush-pink)", color: "var(--brand-action)" },
  "event-coordinator": { icon: Calendar, tint: "var(--brand-mint-green)", color: "var(--success)" },
  "marketing-associate": { icon: Megaphone, tint: "var(--brand-ice-aqua)", color: "var(--brand-aqua-teal)" },
  "customer-service-rep": { icon: Headphones, tint: "var(--brand-soft)", color: "var(--brand-action)" },
  "hr-assistant": { icon: Users, tint: "var(--brand-blush-pink)", color: "var(--brand-action)" },
  "finance-officer": { icon: Calculator, tint: "var(--brand-mint-green)", color: "var(--success)" },
  "procurement-officer": { icon: ShoppingCart, tint: "var(--brand-ice-aqua)", color: "var(--brand-aqua-teal)" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

type ViewMode = "table" | "tile";

export default function JobDescriptionsPage() {
  const [view, setView] = useState<ViewMode>("table");
  const [quickFilter, setQuickFilter] = useState<QuickFilter>("all");
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [employmentType, setEmploymentType] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const departments = useMemo(
    () => Array.from(new Set(jobDescriptions.map((j) => j.department))).sort(),
    [],
  );
  const employmentTypes = useMemo(
    () => Array.from(new Set(jobDescriptions.map((j) => j.employmentType))).sort(),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobDescriptions
      .filter((j) => quickFilter === "all" || j.status === quickFilter)
      .filter((j) => department === "all" || j.department === department)
      .filter((j) => employmentType === "all" || j.employmentType === employmentType)
      .filter((j) => q === "" || j.title.toLowerCase().includes(q));
  }, [query, department, employmentType, quickFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(pageStart, pageStart + PAGE_SIZE);

  const selected = jobDescriptions.find((j) => j.id === selectedId) ?? null;

  function updateFilter<T>(setter: (v: T) => void, value: T) {
    setter(value);
    setPage(1);
  }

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
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryBtn} title="Not implemented yet">
            Export
          </button>
          <button type="button" className={styles.primaryBtn} title="Not implemented yet">
            + New Job Description
          </button>
        </div>
      </div>

      <div className={styles.tabs} role="tablist">
        {quickFilters.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`${styles.tab} ${quickFilter === f.id ? styles.isActive : ""}`}
            onClick={() => updateFilter(setQuickFilter, f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className={styles.toolbar}>
        <SearchInput
          value={query}
          onChange={(v) => updateFilter(setQuery, v)}
          placeholder="Search job descriptions…"
        />
        <FilterSelect
          value={department}
          onChange={(v) => updateFilter(setDepartment, v)}
          label="Filter by department"
        >
          <option value="all">All Departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          value={employmentType}
          onChange={(v) => updateFilter(setEmploymentType, v)}
          label="Filter by employment type"
        >
          <option value="all">All Employment Types</option>
          {employmentTypes.map((t) => (
            <option key={t} value={t}>
              {t}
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
                    <th>Job Title</th>
                    <th>Department</th>
                    <th>Employment Type</th>
                    <th>Status</th>
                    <th>Last Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((job) => {
                    const visual = jobVisuals[job.id] ?? jobVisuals["travel-consultant"];
                    const Icon = visual.icon;
                    return (
                      <tr
                        key={job.id}
                        className={`${styles.row} ${selectedId === job.id ? styles.rowSelected : ""}`}
                        onClick={() => setSelectedId(job.id)}
                      >
                        <td>
                          <div className={styles.titleCell}>
                            <span
                              className={styles.jobIcon}
                              style={{ background: visual.tint, color: visual.color }}
                              aria-hidden="true"
                            >
                              <Icon size={17} />
                            </span>
                            <span>
                              <span className={styles.jobTitle}>{job.title}</span>
                              <span className={styles.jobSummary}>{job.summary}</span>
                            </span>
                          </div>
                        </td>
                        <td>
                          <Badge>{job.department}</Badge>
                        </td>
                        <td className={styles.muted}>{job.employmentType}</td>
                        <td>
                          <Badge tone={statusTone[job.status]}>{statusLabel[job.status]}</Badge>
                        </td>
                        <td className={styles.muted}>{formatDate(job.lastUpdated)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filtered.length === 0 && (
                <p className={styles.empty}>No job descriptions match your filters.</p>
              )}
            </div>
          ) : (
            <div className={styles.cardGrid}>
              {visible.map((job) => {
                const visual = jobVisuals[job.id] ?? jobVisuals["travel-consultant"];
                const Icon = visual.icon;
                return (
                  <article
                    key={job.id}
                    className={`${styles.card} ${selectedId === job.id ? styles.cardSelected : ""}`}
                    onClick={() => setSelectedId(job.id)}
                  >
                    <div className={styles.cardThumb} style={{ background: visual.tint, color: visual.color }}>
                      <Icon size={28} aria-hidden="true" />
                    </div>
                    <div className={styles.cardBody}>
                      <div className={styles.cardTopRow}>
                        <Badge>{job.department}</Badge>
                        <Badge tone={statusTone[job.status]}>{statusLabel[job.status]}</Badge>
                      </div>
                      <h3 className={styles.cardTitle}>{job.title}</h3>
                      <p className={styles.cardSummary}>{job.summary}</p>
                      <div className={styles.cardMeta}>
                        <span>{job.employmentType}</span>
                        <span>Updated {formatDate(job.lastUpdated)}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
              {filtered.length === 0 && (
                <p className={styles.empty}>No job descriptions match your filters.</p>
              )}
            </div>
          )}

          {filtered.length > 0 && (
            <div className={styles.pagination}>
              <span className={styles.paginationSummary}>
                Showing {pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length} job descriptions
              </span>
              <div className={styles.pageControls}>
                <button
                  type="button"
                  className={styles.pageBtn}
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                </button>
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`${styles.pageBtn} ${n === currentPage ? styles.pageBtnActive : ""}`}
                    onClick={() => setPage(n)}
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  className={styles.pageBtn}
                  disabled={currentPage === pageCount}
                  onClick={() => setPage(currentPage + 1)}
                  aria-label="Next page"
                >
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>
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
              <span
                className={styles.panelIcon}
                style={{
                  background: (jobVisuals[selected.id] ?? jobVisuals["travel-consultant"]).tint,
                  color: (jobVisuals[selected.id] ?? jobVisuals["travel-consultant"]).color,
                }}
                aria-hidden="true"
              >
                {(() => {
                  const Icon = (jobVisuals[selected.id] ?? jobVisuals["travel-consultant"]).icon;
                  return <Icon size={20} />;
                })()}
              </span>
              <div className={styles.panelName}>{selected.title}</div>
              <div className={styles.panelMeta}>
                {selected.department} · {selected.employmentType}
              </div>
              <Badge tone={statusTone[selected.status]}>{statusLabel[selected.status]}</Badge>
            </div>

            <div className={styles.panelSection}>
              <span className={styles.panelSectionTitle}>Job Summary</span>
              <p className={styles.panelSummary}>{selected.summary}</p>
            </div>

            <div className={styles.panelSection}>
              <span className={styles.panelSectionTitle}>Key Responsibilities</span>
              <ul className={styles.panelList}>
                {selected.responsibilities.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>

            <div className={styles.panelSection}>
              <span className={styles.panelSectionTitle}>Qualifications</span>
              <ul className={styles.panelList}>
                {selected.qualifications.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>

            <button type="button" className={styles.docBtn} title="Not implemented yet">
              <FileText size={13} aria-hidden="true" />
              {selected.documentLabel}
            </button>

            <div className={styles.panelActions}>
              <button type="button" className={styles.panelPrimaryBtn} title="Not implemented yet">
                Edit
              </button>
              <button
                type="button"
                className={styles.panelSecondaryBtn}
                title="Not implemented yet"
              >
                Duplicate
              </button>
              <button type="button" className={styles.panelDangerBtn} title="Not implemented yet">
                Archive
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
