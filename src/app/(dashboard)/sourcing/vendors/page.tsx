"use client";

import { Fragment, useMemo, useState } from "react";
import { ChevronDown, LayoutGrid, List, Mail } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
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

type ViewMode = "table" | "tile";

export default function VendorsPage() {
  const [view, setView] = useState<ViewMode>("table");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<"all" | VendorStatus>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const v of vendors) counts.set(v.category, (counts.get(v.category) ?? 0) + 1);
    return counts;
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
        <SearchInput value={query} onChange={setQuery} placeholder="Search vendors…" />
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

      {view === "table" ? (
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
      ) : (
        <div className={styles.cardGrid}>
          {filtered.map((vendor) => {
            const isExpanded = expandedId === vendor.id;
            return (
              <article
                key={vendor.id}
                className={`${styles.card} ${isExpanded ? styles.cardSelected : ""}`}
                onClick={() => setExpandedId(isExpanded ? null : vendor.id)}
              >
                <div className={styles.cardTopRow}>
                  <Badge>{vendor.category}</Badge>
                  <Badge tone={statusTone[vendor.status]}>{statusLabel[vendor.status]}</Badge>
                </div>
                <h3 className={styles.cardTitle}>{vendor.name}</h3>
                <p className={styles.cardSummary}>{vendor.contactPerson}</p>
                <div className={styles.cardMeta}>
                  <span>{formatCommission(vendor.commission)}</span>
                  <span>{vendor.rating ? `★ ${vendor.rating}` : "No rating"}</span>
                </div>
                {isExpanded && (
                  <div className={styles.cardDetail}>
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
                )}
              </article>
            );
          })}
          {filtered.length === 0 && <p className={styles.empty}>No vendors match your filters.</p>}
        </div>
      )}
    </div>
  );
}
