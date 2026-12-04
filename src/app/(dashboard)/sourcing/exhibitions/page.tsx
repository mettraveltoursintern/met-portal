"use client";

import { Fragment, useMemo, useState } from "react";
import {
  CalendarDays,
  Wallet,
  HandCoins,
  PiggyBank,
  Search,
  ChevronDown,
  MapPin,
  User,
} from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { MetricCard } from "@/components/data/MetricCard";
import { Badge } from "@/components/ui/Badge";
import { exhibitions, type ExhibitionStatus } from "@/lib/fixtures/exhibitions";
import styles from "./page.module.css";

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

  const totals = useMemo(() => {
    const totalBudget = exhibitions.reduce((sum, e) => sum + e.totalBudget, 0);
    const committed = exhibitions.reduce((sum, e) => sum + e.committed, 0);
    return {
      count: exhibitions.length,
      totalBudget,
      committed,
      remaining: totalBudget - committed,
    };
  }, []);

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
        <button type="button" className={styles.primaryBtn} title="Not implemented yet">
          + Add Exhibition
        </button>
      </div>

      <div className={styles.metrics}>
        <MetricCard icon={CalendarDays} value={totals.count} label="Total Exhibitions" />
        <MetricCard icon={Wallet} value={formatMoney(totals.totalBudget)} label="Estimated Total Budget" />
        <MetricCard icon={HandCoins} value={formatMoney(totals.committed)} label="Committed Spend" tone="attention" />
        <MetricCard icon={PiggyBank} value={formatMoney(totals.remaining)} label="Remaining Variance" tone="success" />
      </div>

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={15} aria-hidden="true" />
          <input
            type="text"
            placeholder="Search exhibitions…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select className={styles.select} value={quarter} onChange={(e) => setQuarter(e.target.value)}>
          <option value="all">All Quarters</option>
          <option value="Q1">Q1</option>
          <option value="Q2">Q2</option>
          <option value="Q3">Q3</option>
          <option value="Q4">Q4</option>
        </select>
        <select
          className={styles.select}
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
        >
          <option value="all">All Statuses</option>
          {Object.entries(statusLabel).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Exhibition / Event</th>
              <th>Scope</th>
              <th>Event Dates</th>
              <th>Venue</th>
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
                    <td className={styles.muted}>{ex.location}</td>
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
                            <User size={13} aria-hidden="true" /> Lead: {ex.lead}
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
    </div>
  );
}
