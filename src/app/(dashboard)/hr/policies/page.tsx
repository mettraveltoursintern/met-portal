"use client";

import { useMemo, useState } from "react";
import {
  Banknote,
  Calendar,
  Clock,
  FileText,
  LayoutGrid,
  List,
  Plane,
  ShieldCheck,
  TriangleAlert,
  X,
  type LucideIcon,
} from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import {
  policies,
  policyAcknowledgments,
  type Policy,
  type PolicyStatus,
} from "@/lib/fixtures/policies";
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

const categoryVisuals: Record<string, { icon: LucideIcon; tint: string; color: string }> = {
  General: { icon: FileText, tint: "var(--brand-soft)", color: "var(--brand-action)" },
  "Leave & Benefits": { icon: Calendar, tint: "var(--brand-mint-green)", color: "var(--success)" },
  Workplace: { icon: Clock, tint: "var(--brand-ice-aqua)", color: "var(--brand-aqua-teal)" },
  Compensation: { icon: Banknote, tint: "var(--brand-blush-pink)", color: "var(--brand-action)" },
  Operations: { icon: Plane, tint: "var(--attention-soft)", color: "var(--attention)" },
  Compliance: { icon: ShieldCheck, tint: "var(--brand-mint-green)", color: "var(--success)" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });
}

function policyTitle(policyId: string) {
  return policies.find((p) => p.id === policyId)?.title ?? "—";
}

function PolicyCard({
  policy,
  isSelected,
  onClick,
}: {
  policy: Policy;
  isSelected: boolean;
  onClick: () => void;
}) {
  const visual = categoryVisuals[policy.category] ?? categoryVisuals.General;
  const Icon = visual.icon;
  return (
    <article
      className={`${styles.card} ${isSelected ? styles.cardSelected : ""}`}
      onClick={onClick}
    >
      <div className={styles.cardThumb} style={{ background: visual.tint, color: visual.color }}>
        <Icon size={28} aria-hidden="true" />
      </div>
      <div className={styles.cardBody}>
        <div className={styles.cardTopRow}>
          <Badge>{policy.category}</Badge>
          <Badge tone={statusTone[policy.status]}>{statusLabel[policy.status]}</Badge>
        </div>
        <h3 className={styles.cardTitle}>{policy.title}</h3>
        <p className={styles.cardSummary}>{policy.summary}</p>
        <div className={styles.cardMeta}>
          <span>{policy.version}</span>
          <span>Effective {formatDate(policy.effectiveDate)}</span>
        </div>
      </div>
    </article>
  );
}

type Tab = "all" | "category" | "acknowledgments" | "updates";
type ViewMode = "tile" | "table";

export default function PoliciesPage() {
  const [tab, setTab] = useState<Tab>("all");
  const [view, setView] = useState<ViewMode>("tile");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<"all" | PolicyStatus>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [ackQuery, setAckQuery] = useState("");
  const [ackPolicy, setAckPolicy] = useState("all");

  const categories = useMemo(
    () => Array.from(new Set(policies.map((p) => p.category))).sort(),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return policies
      .filter((p) => category === "all" || p.category === category)
      .filter((p) => status === "all" || p.status === status)
      .filter((p) => q === "" || p.title.toLowerCase().includes(q));
  }, [query, category, status]);

  const selected = policies.find((p) => p.id === selectedId) ?? null;

  const filteredAcknowledgments = useMemo(() => {
    const q = ackQuery.trim().toLowerCase();
    return policyAcknowledgments
      .filter((a) => ackPolicy === "all" || a.policyId === ackPolicy)
      .filter(
        (a) =>
          q === "" ||
          a.employee.toLowerCase().includes(q) ||
          policyTitle(a.policyId).toLowerCase().includes(q),
      );
  }, [ackQuery, ackPolicy]);

  const recentUpdates = useMemo(
    () => [...policies].sort((a, b) => (a.effectiveDate < b.effectiveDate ? 1 : -1)),
    [],
  );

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
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryBtn} title="Not implemented yet">
            Export
          </button>
          <button type="button" className={styles.primaryBtn} title="Not implemented yet">
            + New Policy
          </button>
        </div>
      </div>

      <div className={styles.tabs} role="tablist">
        <button
          type="button"
          className={`${styles.tab} ${tab === "all" ? styles.isActive : ""}`}
          onClick={() => setTab("all")}
        >
          All Policies
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "category" ? styles.isActive : ""}`}
          onClick={() => setTab("category")}
        >
          By Category
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "acknowledgments" ? styles.isActive : ""}`}
          onClick={() => setTab("acknowledgments")}
        >
          Acknowledgments
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "updates" ? styles.isActive : ""}`}
          onClick={() => setTab("updates")}
        >
          Policy Updates
        </button>
      </div>

      {tab === "all" && (
        <>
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
              {view === "tile" ? (
                <div className={styles.cardGrid}>
                  {filtered.map((p) => (
                    <PolicyCard
                      key={p.id}
                      policy={p}
                      isSelected={selectedId === p.id}
                      onClick={() => setSelectedId(p.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Policy Title</th>
                        <th>Category</th>
                        <th>Version</th>
                        <th>Effective Date</th>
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
                          <td>
                            <Badge>{p.category}</Badge>
                          </td>
                          <td className={styles.muted}>{p.version}</td>
                          <td className={styles.muted}>{formatDate(p.effectiveDate)}</td>
                          <td>
                            <Badge tone={statusTone[p.status]}>{statusLabel[p.status]}</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {filtered.length === 0 && (
                <p className={styles.empty}>No policies match your filters.</p>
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
                  <div
                    className={styles.panelIcon}
                    style={{
                      background: (categoryVisuals[selected.category] ?? categoryVisuals.General).tint,
                      color: (categoryVisuals[selected.category] ?? categoryVisuals.General).color,
                    }}
                    aria-hidden="true"
                  >
                    {(() => {
                      const Icon = (categoryVisuals[selected.category] ?? categoryVisuals.General).icon;
                      return <Icon size={20} />;
                    })()}
                  </div>
                  <div className={styles.panelName}>{selected.title}</div>
                  <div className={styles.panelMeta}>
                    {selected.category} · {selected.version}
                  </div>
                  <Badge tone={statusTone[selected.status]}>{statusLabel[selected.status]}</Badge>
                </div>

                <div className={styles.panelSection}>
                  <span className={styles.panelSectionTitle}>Policy Overview</span>
                  <p className={styles.panelSummary}>{selected.summary}</p>
                </div>

                <div className={styles.panelSection}>
                  <span className={styles.panelSectionTitle}>Key Provisions</span>
                  <ul className={styles.panelList}>
                    {selected.keyProvisions.map((kp) => (
                      <li key={kp}>{kp}</li>
                    ))}
                  </ul>
                </div>

                <div className={styles.panelSection}>
                  <dl className={styles.panelFields}>
                    <div>
                      <dt>Effective Date</dt>
                      <dd>{formatDate(selected.effectiveDate)}</dd>
                    </div>
                    <div>
                      <dt>Next Review</dt>
                      <dd>{formatDate(selected.nextReviewDate)}</dd>
                    </div>
                  </dl>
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
        </>
      )}

      {tab === "category" && (
        <div className={styles.categoryStack}>
          {categories.map((c) => (
            <div key={c} className={styles.categoryGroup}>
              <h2 className={styles.categoryHeading}>{c}</h2>
              <div className={styles.cardGrid}>
                {policies
                  .filter((p) => p.category === c)
                  .map((p) => (
                    <PolicyCard
                      key={p.id}
                      policy={p}
                      isSelected={false}
                      onClick={() => {
                        setTab("all");
                        setCategory("all");
                        setSelectedId(p.id);
                      }}
                    />
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "acknowledgments" && (
        <>
          <div className={styles.banner}>
            <TriangleAlert size={16} aria-hidden="true" />
            Acknowledgment tracking is a proposed extension, not yet confirmed with MET — shown
            here with illustrative placeholder data only.
          </div>

          <div className={styles.toolbar}>
            <SearchInput
              value={ackQuery}
              onChange={setAckQuery}
              placeholder="Search employee or policy…"
            />
            <FilterSelect value={ackPolicy} onChange={setAckPolicy} label="Filter by policy">
              <option value="all">All Policies</option>
              {policies.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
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
                  <th>Policy</th>
                  <th>Acknowledged</th>
                </tr>
              </thead>
              <tbody>
                {filteredAcknowledgments.map((a) => (
                  <tr key={a.id}>
                    <td className={styles.strong}>{a.employee}</td>
                    <td>
                      <Badge>{a.department}</Badge>
                    </td>
                    <td className={styles.muted}>{policyTitle(a.policyId)}</td>
                    <td>
                      {a.acknowledgedOn ? (
                        <Badge tone="success">{formatDate(a.acknowledgedOn)}</Badge>
                      ) : (
                        <Badge tone="attention">Pending</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredAcknowledgments.length === 0 && (
              <p className={styles.empty}>No acknowledgments match your filters.</p>
            )}
          </div>
        </>
      )}

      {tab === "updates" && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Policy Title</th>
                <th>Category</th>
                <th>Version</th>
                <th>Effective Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentUpdates.map((p) => (
                <tr key={p.id}>
                  <td className={styles.strong}>{p.title}</td>
                  <td>
                    <Badge>{p.category}</Badge>
                  </td>
                  <td className={styles.muted}>{p.version}</td>
                  <td className={styles.muted}>{formatDate(p.effectiveDate)}</td>
                  <td>
                    <Badge tone={statusTone[p.status]}>{statusLabel[p.status]}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
