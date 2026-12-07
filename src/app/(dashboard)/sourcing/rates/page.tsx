"use client";

import { Fragment, useMemo, useState } from "react";
import { ChevronDown, FileText } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { contractedRates, type RateStatus } from "@/lib/fixtures/contracted-rates";
import styles from "./page.module.css";

const statusLabel: Record<RateStatus, string> = {
  active: "Active",
  expiring: "Expiring Soon",
  "for-renewal": "For Renewal",
};

const statusTone: Record<RateStatus, "success" | "attention"> = {
  active: "success",
  expiring: "attention",
  "for-renewal": "attention",
};

function formatMoney(amount: number, currency: string) {
  const symbol = currency === "PHP" ? "₱" : currency === "USD" ? "$" : currency === "SGD" ? "S$" : currency;
  return `${symbol}${amount.toLocaleString("en-PH")}`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });
}

export default function ContractedRatesPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<"all" | RateStatus>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(contractedRates.map((r) => r.category))).sort(),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contractedRates
      .filter((r) => category === "all" || r.category === category)
      .filter((r) => status === "all" || r.status === status)
      .filter((r) => q === "" || r.partner.toLowerCase().includes(q));
  }, [query, category, status]);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Contracted Rates</h1>
          <p className={styles.description}>
            Negotiated rates and special agreements with hotels, airlines, transport providers,
            and other partners.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryBtn} title="Not implemented yet">
            Export
          </button>
          <button type="button" className={styles.primaryBtn} title="Not implemented yet">
            + Add Rate
          </button>
        </div>
      </div>

      <div className={styles.toolbar}>
        <SearchInput value={query} onChange={setQuery} placeholder="Search contracted rates…" />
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
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Partner / Provider</th>
              <th>Category</th>
              <th>Rate Type</th>
              <th>Contract Period</th>
              <th>Net Rate</th>
              <th>Selling Rate</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((rate) => {
              const isExpanded = expandedId === rate.id;
              const margin = (((rate.sellingRate - rate.netRate) / rate.netRate) * 100).toFixed(0);
              return (
                <Fragment key={rate.id}>
                  <tr
                    className={styles.row}
                    onClick={() => setExpandedId(isExpanded ? null : rate.id)}
                  >
                    <td className={styles.strong}>{rate.partner}</td>
                    <td>
                      <Badge>{rate.category}</Badge>
                    </td>
                    <td className={styles.muted}>{rate.rateType}</td>
                    <td className={styles.muted}>
                      {formatDate(rate.contractStart)} – {formatDate(rate.contractEnd)}
                    </td>
                    <td className={styles.muted}>
                      {formatMoney(rate.netRate, rate.currency)} {rate.unit}
                    </td>
                    <td className={styles.strong}>
                      {formatMoney(rate.sellingRate, rate.currency)}{" "}
                      <span className={styles.marginTag}>+{margin}%</span>
                    </td>
                    <td>
                      <Badge tone={statusTone[rate.status]}>{statusLabel[rate.status]}</Badge>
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
                            <strong>Inclusions:</strong> {rate.inclusions}
                          </span>
                          <span className={styles.docLink}>
                            <FileText size={13} aria-hidden="true" />
                            {rate.sourceDocument}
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

        {filtered.length === 0 && <p className={styles.empty}>No contracted rates match your filters.</p>}
      </div>
    </div>
  );
}
