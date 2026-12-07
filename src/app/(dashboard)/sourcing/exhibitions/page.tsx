"use client";

import { Fragment, useMemo, useState } from "react";
import { CalendarDays, ChevronDown, MapPin, LayoutGrid, List, User } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { AvatarStack } from "@/components/data/AvatarStack";
import { GradientInfoCard, gradientVariantFor } from "@/components/data/GradientInfoCard";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { exhibitions, type ExhibitionStatus } from "@/lib/fixtures/exhibitions";
import styles from "./page.module.css";

type ViewMode = "list" | "grid";

const statusLabel: Record<ExhibitionStatus, string> = {
  confirmed: "Confirmed",
  planning: "Planning",
  "under-review": "Under Review",
};

const statusTone: Record<ExhibitionStatus, "success" | "info" | "attention"> = {
  confirmed: "success",
  planning: "info",
  "under-review": "attention",
};

function formatMoney(amount: number) {
  return `₱${amount.toLocaleString("en-PH")}`;
}

function formatDateRange(start: string, end: string) {
  const s = new Date(start);
  const e = new Date(end);
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  return `${s.toLocaleDateString("en-PH", opts)} – ${e.toLocaleDateString("en-PH", {
    ...opts,
    year: "numeric",
  })}`;
}

function quarterOf(iso: string) {
  const month = new Date(iso).getMonth();
  return `Q${Math.floor(month / 3) + 1}`;
}

export default function ExhibitionsPage() {
  const [query, setQuery] = useState("");
  const [quarter, setQuarter] = useState("all");
  const [status, setStatus] = useState<"all" | ExhibitionStatus>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [view, setView] = useState<ViewMode>("list");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exhibitions
      .filter((e) => quarter === "all" || quarterOf(e.startDate) === quarter)
      .filter((e) => status === "all" || e.status === status)
      .filter(
        (e) =>
          q === "" ||
          e.name.toLowerCase().includes(q) ||
          e.location.toLowerCase().includes(q) ||
          e.venue.toLowerCase().includes(q),
      );
  }, [query, quarter, status]);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Upcoming Exhibitions</h1>
          <p className={styles.description}>
            Track, plan, and manage industry exhibitions, travel expos, and trade shows.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryBtn} title="Not implemented yet">
            Export
          </button>
          <button type="button" className={styles.primaryBtn} title="Not implemented yet">
            + Add Exhibition
          </button>
        </div>
      </div>

      <div className={styles.toolbar}>
        <SearchInput value={query} onChange={setQuery} placeholder="Search exhibitions…" />
        <FilterSelect value={quarter} onChange={setQuarter} label="Filter by quarter">
          <option value="all">All Quarters</option>
          <option value="Q1">Q1</option>
          <option value="Q2">Q2</option>
          <option value="Q3">Q3</option>
          <option value="Q4">Q4</option>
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
            className={`${styles.viewBtn} ${view === "list" ? styles.viewBtnActive : ""}`}
            onClick={() => setView("list")}
            aria-label="Table view"
            aria-pressed={view === "list"}
          >
            <List size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${styles.viewBtn} ${view === "grid" ? styles.viewBtnActive : ""}`}
            onClick={() => setView("grid")}
            aria-label="Tile view"
            aria-pressed={view === "grid"}
          >
            <LayoutGrid size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {view === "grid" ? (
        filtered.length === 0 ? (
          <p className={styles.empty}>No exhibitions match your filters.</p>
        ) : (
          <div className={styles.grid}>
            {filtered.map((ex, i) => (
              <GradientInfoCard
                key={ex.id}
                title={ex.name}
                people={ex.team}
                variant={gradientVariantFor(i)}
                rows={[
                  { icon: CalendarDays, label: formatDateRange(ex.startDate, ex.endDate) },
                  { icon: User, label: `Lead: ${ex.lead}` },
                ]}
              />
            ))}
          </div>
        )
      ) : (
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Exhibition / Event</th>
              <th>Scope</th>
              <th>Event Dates</th>
              <th>Team</th>
              <th>Total Budget</th>
              <th>Committed</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((ex) => {
              const isExpanded = expandedId === ex.id;
              return (
                <Fragment key={ex.id}>
                  <tr
                    className={styles.row}
                    onClick={() => setExpandedId(isExpanded ? null : ex.id)}
                  >
                    <td>
                      <div className={styles.nameCell}>
                        <span className={styles.code}>{ex.code}</span>
                        {ex.name}
                      </div>
                    </td>
                    <td>
                      <Badge>{ex.scope}</Badge>
                    </td>
                    <td className={styles.muted}>{formatDateRange(ex.startDate, ex.endDate)}</td>
                    <td>
                      <AvatarStack people={ex.team} />
                    </td>
                    <td className={styles.muted}>{formatMoney(ex.totalBudget)}</td>
                    <td className={styles.muted}>{formatMoney(ex.committed)}</td>
                    <td>
                      <Badge tone={statusTone[ex.status]}>{statusLabel[ex.status]}</Badge>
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
                      <td colSpan={8}>
                        <div className={styles.detail}>
                          <span>
                            <MapPin size={13} aria-hidden="true" /> {ex.venue}, {ex.location}
                          </span>
                          <span>
                            <strong>Lead:</strong> {ex.lead}
                          </span>
                          <span>
                            <strong>Booth:</strong> {ex.boothRef}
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
          <p className={styles.empty}>No exhibitions match your filters.</p>
        )}
      </div>
      )}
    </div>
  );
}
