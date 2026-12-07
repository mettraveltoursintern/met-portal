"use client";

import { useMemo, useState } from "react";
import { Briefcase, ChevronLeft, ChevronRight, LayoutGrid, List, TriangleAlert, X } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import {
  jobOpenings,
  candidates,
  interviews,
  pipelineStageLabel,
  type JobOpeningStatus,
  type PipelineStage,
} from "@/lib/fixtures/recruitment";
import styles from "./page.module.css";

const PAGE_SIZE = 5;
const tints = ["tintPink", "tintTeal", "tintMint", "tintIce"] as const;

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

const stages: PipelineStage[] = ["applied", "screening", "interview", "offer", "hired"];

function initialsOf(name: string) {
  return name
    .split(" ")
    .map((p) => p.charAt(0))
    .join("")
    .toUpperCase();
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

type Tab = "openings" | "applicants" | "interviews";
type ViewMode = "table" | "tile";

export default function RecruitmentPage() {
  const [tab, setTab] = useState<Tab>("openings");
  const [view, setView] = useState<ViewMode>("table");

  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [status, setStatus] = useState<"all" | JobOpeningStatus>("all");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [candQuery, setCandQuery] = useState("");
  const [candDepartment, setCandDepartment] = useState("all");
  const [candStage, setCandStage] = useState<"all" | PipelineStage>("all");

  const departments = useMemo(
    () => Array.from(new Set(jobOpenings.map((j) => j.department))).sort(),
    [],
  );
  const candDepartments = useMemo(
    () => Array.from(new Set(candidates.map((c) => c.department))).sort(),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobOpenings
      .filter((j) => department === "all" || j.department === department)
      .filter((j) => status === "all" || j.status === status)
      .filter((j) => q === "" || j.title.toLowerCase().includes(q));
  }, [query, department, status]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(pageStart, pageStart + PAGE_SIZE);
  const selected = jobOpenings.find((j) => j.id === selectedId) ?? null;

  const filteredCandidates = useMemo(() => {
    const q = candQuery.trim().toLowerCase();
    return candidates
      .filter((c) => candDepartment === "all" || c.department === candDepartment)
      .filter((c) => candStage === "all" || c.stage === candStage)
      .filter(
        (c) =>
          q === "" ||
          c.name.toLowerCase().includes(q) ||
          c.position.toLowerCase().includes(q),
      );
  }, [candQuery, candDepartment, candStage]);

  function updateJobFilter<T>(setter: (v: T) => void, value: T) {
    setter(value);
    setPage(1);
  }

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Recruitment</h1>
          <p className={styles.description}>
            Manage job openings, track candidates, and streamline the hiring process.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryBtn} title="Not implemented yet">
            Export
          </button>
          <button type="button" className={styles.primaryBtn} title="Not implemented yet">
            + Create Job Opening
          </button>
        </div>
      </div>

      <div className={styles.banner}>
        <TriangleAlert size={16} aria-hidden="true" />
        Candidate pipeline and interview tracking are proposed extensions, not yet confirmed with
        MET — shown here with illustrative placeholder data only.
      </div>

      <div className={styles.pipelineSection}>
        <div className={styles.pipelineHead}>
          <h2 className={styles.pipelineTitle}>Candidate Pipeline</h2>
        </div>
        <div className={styles.pipelineGrid}>
          {stages.map((stage) => {
            const stageCandidates = candidates.filter((c) => c.stage === stage);
            const visibleCands = stageCandidates.slice(0, 3);
            const overflow = stageCandidates.length - visibleCands.length;
            return (
              <div key={stage} className={styles.stageCard}>
                <p className={styles.stageTitle}>
                  {pipelineStageLabel[stage]}
                  <span className={styles.stageCount}>{stageCandidates.length}</span>
                </p>
                <div className={styles.stageCandidates}>
                  {visibleCands.map((c, i) => (
                    <div key={c.id} className={styles.candidateChip}>
                      <span
                        className={`${styles.chipAvatar} ${styles[tints[i % tints.length]]}`}
                        aria-hidden="true"
                      >
                        {initialsOf(c.name)}
                      </span>
                      <span>
                        <span className={styles.chipName}>{c.name}</span>
                        <span className={styles.chipPosition}>{c.position}</span>
                      </span>
                    </div>
                  ))}
                  {overflow > 0 && <span className={styles.chipMore}>+{overflow} more</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className={styles.tabs} role="tablist">
        <button
          type="button"
          className={`${styles.tab} ${tab === "openings" ? styles.isActive : ""}`}
          onClick={() => setTab("openings")}
        >
          Job Openings <Badge>{`${jobOpenings.length}`}</Badge>
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "applicants" ? styles.isActive : ""}`}
          onClick={() => setTab("applicants")}
        >
          Applicants <Badge>{`${candidates.length}`}</Badge>
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "interviews" ? styles.isActive : ""}`}
          onClick={() => setTab("interviews")}
        >
          Interviews <Badge>{`${interviews.length}`}</Badge>
        </button>
      </div>

      {tab === "openings" && (
        <>
          <div className={styles.toolbar}>
            <SearchInput
              value={query}
              onChange={(v) => updateJobFilter(setQuery, v)}
              placeholder="Search job openings…"
            />
            <FilterSelect
              value={department}
              onChange={(v) => updateJobFilter(setDepartment, v)}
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
              value={status}
              onChange={(v) => updateJobFilter(setStatus, v as typeof status)}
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
                        <th>Job Opening</th>
                        <th>Department</th>
                        <th>Applicants</th>
                        <th>Status</th>
                        <th>Posted On</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map((job) => {
                        const applicantCount = candidates.filter(
                          (c) => c.jobOpeningId === job.id,
                        ).length;
                        return (
                          <tr
                            key={job.id}
                            className={`${styles.row} ${selectedId === job.id ? styles.rowSelected : ""}`}
                            onClick={() => setSelectedId(job.id)}
                          >
                            <td className={styles.strong}>
                              {job.title}
                              {job.urgency === "urgent" && <Badge tone="attention">Urgent</Badge>}
                            </td>
                            <td>
                              <Badge>{job.department}</Badge>
                            </td>
                            <td className={styles.muted}>{applicantCount}</td>
                            <td>
                              <Badge tone={statusTone[job.status]}>{statusLabel[job.status]}</Badge>
                            </td>
                            <td className={styles.muted}>{formatDate(job.postedDate)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {filtered.length === 0 && (
                    <p className={styles.empty}>No job openings match your filters.</p>
                  )}
                </div>
              ) : (
                <div className={styles.cardGrid}>
                  {visible.map((job) => {
                    const applicantCount = candidates.filter(
                      (c) => c.jobOpeningId === job.id,
                    ).length;
                    return (
                      <article
                        key={job.id}
                        className={`${styles.card} ${selectedId === job.id ? styles.cardSelected : ""}`}
                        onClick={() => setSelectedId(job.id)}
                      >
                        <div className={styles.cardThumb}>
                          <Briefcase size={28} aria-hidden="true" />
                        </div>
                        <div className={styles.cardBody}>
                          <div className={styles.cardTopRow}>
                            <Badge>{job.department}</Badge>
                            <Badge tone={statusTone[job.status]}>{statusLabel[job.status]}</Badge>
                          </div>
                          <h3 className={styles.cardTitle}>
                            {job.title}
                            {job.urgency === "urgent" && <Badge tone="attention">Urgent</Badge>}
                          </h3>
                          <div className={styles.cardMeta}>
                            <span>{applicantCount} applicants</span>
                            <span>Posted {formatDate(job.postedDate)}</span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                  {filtered.length === 0 && (
                    <p className={styles.empty}>No job openings match your filters.</p>
                  )}
                </div>
              )}

              {filtered.length > 0 && (
                <div className={styles.pagination}>
                  <span className={styles.paginationSummary}>
                    Showing {pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, filtered.length)} of{" "}
                    {filtered.length} job openings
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
                  <span className={styles.panelIcon} aria-hidden="true">
                    <Briefcase size={20} />
                  </span>
                  <div className={styles.panelName}>{selected.title}</div>
                  <div className={styles.panelMeta}>
                    {selected.department} · {selected.employmentType}
                  </div>
                  <Badge tone={statusTone[selected.status]}>{statusLabel[selected.status]}</Badge>
                </div>

                <div className={styles.panelSection}>
                  <span className={styles.panelSectionTitle}>Description</span>
                  <p className={styles.panelSummary}>{selected.description}</p>
                </div>

                <div className={styles.panelSection}>
                  <dl className={styles.panelFields}>
                    <div>
                      <dt>Applicants</dt>
                      <dd>
                        {candidates.filter((c) => c.jobOpeningId === selected.id).length}
                      </dd>
                    </div>
                    <div>
                      <dt>Headcount</dt>
                      <dd>{selected.headcount}</dd>
                    </div>
                    <div>
                      <dt>Work Setup</dt>
                      <dd>{selected.workSetup}</dd>
                    </div>
                    <div>
                      <dt>Posted On</dt>
                      <dd>{formatDate(selected.postedDate)}</dd>
                    </div>
                    <div>
                      <dt>Deadline</dt>
                      <dd>{formatDate(selected.deadline)}</dd>
                    </div>
                  </dl>
                </div>

                <button type="button" className={styles.panelPrimaryBtn} title="Not implemented yet">
                  View Job Details
                </button>
              </aside>
            )}
          </div>
        </>
      )}

      {tab === "applicants" && (
        <>
          <div className={styles.toolbar}>
            <SearchInput
              value={candQuery}
              onChange={setCandQuery}
              placeholder="Search applicants…"
            />
            <FilterSelect
              value={candDepartment}
              onChange={setCandDepartment}
              label="Filter by department"
            >
              <option value="all">All Departments</option>
              {candDepartments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </FilterSelect>
            <FilterSelect
              value={candStage}
              onChange={(v) => setCandStage(v as typeof candStage)}
              label="Filter by stage"
            >
              <option value="all">All Stages</option>
              {stages.map((s) => (
                <option key={s} value={s}>
                  {pipelineStageLabel[s]}
                </option>
              ))}
            </FilterSelect>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Position Applied</th>
                  <th>Department</th>
                  <th>Stage</th>
                  <th>Applied On</th>
                </tr>
              </thead>
              <tbody>
                {filteredCandidates.map((c) => (
                  <tr key={c.id}>
                    <td className={styles.strong}>{c.name}</td>
                    <td className={styles.muted}>{c.position}</td>
                    <td>
                      <Badge>{c.department}</Badge>
                    </td>
                    <td>
                      <Badge tone={c.stage === "hired" ? "success" : "neutral"}>
                        {pipelineStageLabel[c.stage]}
                      </Badge>
                    </td>
                    <td className={styles.muted}>{formatDate(c.appliedOn)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredCandidates.length === 0 && (
              <p className={styles.empty}>No applicants match your filters.</p>
            )}
          </div>
        </>
      )}

      {tab === "interviews" && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Candidate</th>
                <th>Position</th>
                <th>Interviewer</th>
              </tr>
            </thead>
            <tbody>
              {interviews.map((i) => (
                <tr key={i.id}>
                  <td className={styles.strong}>{formatDate(i.date)}</td>
                  <td className={styles.muted}>{i.time}</td>
                  <td className={styles.muted}>{i.candidateName}</td>
                  <td className={styles.muted}>{i.position}</td>
                  <td className={styles.muted}>{i.interviewer}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {interviews.length === 0 && (
            <p className={styles.empty}>No interviews scheduled.</p>
          )}
        </div>
      )}
    </div>
  );
}
