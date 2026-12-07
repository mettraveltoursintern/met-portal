"use client";

import { Fragment, useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { assets, purchaseRequests, type PRStatus } from "@/lib/fixtures/inventory";
import styles from "./page.module.css";

const prStatusLabel: Record<PRStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  completed: "Completed",
};

const prStatusTone: Record<PRStatus, "success" | "attention" | "neutral"> = {
  pending: "attention",
  approved: "success",
  rejected: "neutral",
  completed: "success",
};

function formatMoney(amount: number) {
  return `₱${amount.toLocaleString("en-PH")}`;
}

type Tab = "inventory" | "requests";

export default function InventoryPage() {
  const [tab, setTab] = useState<Tab>("inventory");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<"all" | PRStatus>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(assets.map((a) => a.category))).sort(),
    [],
  );

  const filteredAssets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets
      .filter((a) => category === "all" || a.category === category)
      .filter((a) => q === "" || a.name.toLowerCase().includes(q) || a.assetId.toLowerCase().includes(q));
  }, [query, category]);

  const filteredPRs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return purchaseRequests
      .filter((p) => status === "all" || p.status === status)
      .filter((p) => q === "" || p.purpose.toLowerCase().includes(q) || p.reference.toLowerCase().includes(q));
  }, [query, status]);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Inventory, Supplies &amp; PRs</h1>
          <p className={styles.description}>
            Unified view of office equipment inventory, supplies, and purchase requests.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryBtn} title="Not implemented yet">
            Export
          </button>
          <button type="button" className={styles.primaryBtn} title="Not implemented yet">
            + New Purchase Request
          </button>
        </div>
      </div>

      <div className={styles.tabs} role="tablist">
        <button
          type="button"
          className={`${styles.tab} ${tab === "inventory" ? styles.isActive : ""}`}
          onClick={() => setTab("inventory")}
        >
          Inventory
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "requests" ? styles.isActive : ""}`}
          onClick={() => setTab("requests")}
        >
          Purchase Requests
        </button>
      </div>

      {tab === "inventory" ? (
        <>
          <div className={styles.toolbar}>
            <SearchInput value={query} onChange={setQuery} placeholder="Search assets…" />
            <FilterSelect value={category} onChange={setCategory} label="Filter by category">
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </FilterSelect>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Asset ID</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Model / Serial</th>
                  <th>Qty</th>
                  <th>Unit Value</th>
                  <th>Assigned To</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssets.map((a) => (
                  <tr key={a.id}>
                    <td className={styles.strong}>{a.assetId}</td>
                    <td className={styles.muted}>{a.name}</td>
                    <td>
                      <Badge>{a.category}</Badge>
                    </td>
                    <td className={styles.muted}>
                      {a.model} {a.serial !== "—" && `/ ${a.serial}`}
                    </td>
                    <td className={styles.muted}>{a.quantity}</td>
                    <td className={styles.muted}>{formatMoney(a.unitValue)}</td>
                    <td className={styles.muted}>{a.assignedTo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredAssets.length === 0 && (
              <p className={styles.empty}>No assets match your filters.</p>
            )}
          </div>
        </>
      ) : (
        <>
          <div className={styles.toolbar}>
            <SearchInput value={query} onChange={setQuery} placeholder="Search purchase requests…" />
            <FilterSelect
              value={status}
              onChange={(v) => setStatus(v as typeof status)}
              label="Filter by status"
            >
              <option value="all">All Statuses</option>
              {Object.entries(prStatusLabel).map(([value, label]) => (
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
                  <th>Reference</th>
                  <th>Date</th>
                  <th>Vendor</th>
                  <th>Purpose</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filteredPRs.map((p) => {
                  const isExpanded = expandedId === p.id;
                  return (
                    <Fragment key={p.id}>
                      <tr
                        className={styles.row}
                        onClick={() => setExpandedId(isExpanded ? null : p.id)}
                      >
                        <td className={styles.strong}>{p.reference}</td>
                        <td className={styles.muted}>
                          {new Date(p.date).toLocaleDateString("en-PH", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </td>
                        <td className={styles.muted}>{p.vendor}</td>
                        <td className={styles.muted}>{p.purpose}</td>
                        <td className={styles.strong}>{formatMoney(p.amount)}</td>
                        <td>
                          <Badge tone={prStatusTone[p.status]}>{prStatusLabel[p.status]}</Badge>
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
                              <strong>Approver:</strong> {p.approver}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
            {filteredPRs.length === 0 && (
              <p className={styles.empty}>No purchase requests match your filters.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
