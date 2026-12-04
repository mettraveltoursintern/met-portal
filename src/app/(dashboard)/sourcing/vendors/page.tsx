"use client";

import { Fragment, useMemo, useState } from "react";
import { Store, CheckCircle2, Clock, Star, Percent, Search, ChevronDown, Mail } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { MetricCard } from "@/components/data/MetricCard";
import { Badge } from "@/components/ui/Badge";
import { vendors, vendorCategories, type VendorStatus } from "@/lib/fixtures/vendors";
import styles from "./page.module.css";

const statusLabel: Record<VendorStatus, string> = {
  active: "Active",
  "for-evaluation": "For Re-evaluation",
  inactive: "Inactive / Blocked",
};

const statusTone: Record<VendorStatus, "success" | "attention" | "neutral"> = {
  active: "success",
  "for-evaluation": "attention",
  inactive: "neutral",
};

function formatCommission(v: (typeof vendors)[number]["commission"]) {
  return v.type === "percent" ? `${v.value.toFixed(1)}%` : v.label;
}

export default function VendorsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<"all" | VendorStatus>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const v of vendors) counts.set(v.category, (counts.get(v.category) ?? 0) + 1);
    return counts;
  }, []);

  // Average commission: percentage terms only, excluding fixed/net-rate
  // agreements — master brief 7.2.
  const totals = useMemo(() => {
    const percentOnes = vendors.filter((v) => v.commission.type === "percent");
    const avgCommission =
      percentOnes.length === 0
        ? null
        : percentOnes.reduce((sum, v) => sum + (v.commission as { value: number }).value, 0) /
          percentOnes.length;
    const rated = vendors.filter((v) => v.rating !== null);
    const avgRating =
      rated.length === 0 ? null : rated.reduce((sum, v) => sum + (v.rating ?? 0), 0) / rated.length;

    return {
      total: vendors.length,
      active: vendors.filter((v) => v.status === "active").length,
      forEvaluation: vendors.filter((v) => v.status === "for-evaluation").length,
      avgCommission,
      avgRating,
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vendors
      .filter((v) => category === "all" || v.category === category)
      .filter((v) => status === "all" || v.status === status)
      .filter(
        (v) =>
          q === "" ||
          v.name.toLowerCase().includes(q) ||
          v.contactPerson.toLowerCase().includes(q),
      );
  }, [query, category, status]);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Vendors &amp; Suppliers</h1>
          <p className={styles.description}>
            Directory of accredited vendors and suppliers for travel operations, events, and
            corporate requirements.
          </p>
        </div>
        <button type="button" className={styles.primaryBtn} title="Not implemented yet">
          + Add Vendor
        </button>
      </div>

      <div className={styles.metrics}>
        <MetricCard icon={Store} value={totals.total} label="Total Vendors" />
        <MetricCard icon={CheckCircle2} value={totals.active} label="Active Vendors" tone="success" />
        <MetricCard icon={Clock} value={totals.forEvaluation} label="For Re-evaluation" tone="attention" />
        <MetricCard
          icon={Percent}
          value={totals.avgCommission ? `${totals.avgCommission.toFixed(1)}%` : "—"}
          label="Avg. Commission (% terms only)"
        />
        <MetricCard
          icon={Star}
          value={totals.avgRating ? totals.avgRating.toFixed(1) : "—"}
          label="Avg. Partner Rating"
        />
      </div>

      <div className={styles.chipRow}>
        <button
          type="button"
          className={`${styles.chip} ${category === "all" ? styles.chipActive : ""}`}
          onClick={() => setCategory("all")}
        >
          All Categories <span>{vendors.length}</span>
        </button>
        {vendorCategories.map((c) => (
          <button
            key={c}
            type="button"
            className={`${styles.chip} ${category === c ? styles.chipActive : ""}`}
            onClick={() => setCategory(c)}
          >
            {c} <span>{categoryCounts.get(c) ?? 0}</span>
          </button>
        ))}
      </div>

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={15} aria-hidden="true" />
          <input
            type="text"
            placeholder="Search vendors…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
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
              <th>Vendor</th>
              <th>Category</th>
              <th>Contact Person</th>
              <th>Commission / Terms</th>
              <th>Rating</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((vendor) => {
              const isExpanded = expandedId === vendor.id;
              return (
                <Fragment key={vendor.id}>
                  <tr
                    className={styles.row}
                    onClick={() => setExpandedId(isExpanded ? null : vendor.id)}
                  >
                    <td className={styles.strong}>{vendor.name}</td>
                    <td>
                      <Badge>{vendor.category}</Badge>
                    </td>
                    <td className={styles.muted}>{vendor.contactPerson}</td>
                    <td className={styles.muted}>{formatCommission(vendor.commission)}</td>
                    <td className={styles.muted}>{vendor.rating ? `★ ${vendor.rating}` : "—"}</td>
                    <td>
                      <Badge tone={statusTone[vendor.status]}>{statusLabel[vendor.status]}</Badge>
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
                      <td colSpan={7}>
                        <div className={styles.detail}>
                          <span>
                            <strong>Coverage territory:</strong> {vendor.coverageTerritory}
                          </span>
                          <span>
                            <strong>Contract expiry:</strong>{" "}
                            {new Date(vendor.contractExpiry).toLocaleDateString("en-PH", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                          <span>
                            <Mail size={13} aria-hidden="true" /> {vendor.contactEmail}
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

        {filtered.length === 0 && <p className={styles.empty}>No vendors match your filters.</p>}
      </div>
    </div>
  );
}
