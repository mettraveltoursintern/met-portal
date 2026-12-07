"use client";

import { useMemo, useState } from "react";
import {
  ChevronRight,
  ChevronDown,
  Calendar,
  Plane,
  Wallet,
  Laptop,
  GraduationCap,
  Banknote,
  ShoppingCart,
  Clock,
  type LucideIcon,
} from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import {
  formTemplates,
  myRequests,
  pendingApprovals,
  type RequestStatus,
} from "@/lib/fixtures/forms";
import styles from "./page.module.css";

const formVisuals: Record<string, { icon: LucideIcon; tint: string; color: string }> = {
  "leave-request": { icon: Calendar, tint: "var(--brand-soft)", color: "var(--brand-action)" },
  "travel-authorization": { icon: Plane, tint: "var(--brand-mint-green)", color: "var(--success)" },
  reimbursement: { icon: Wallet, tint: "var(--brand-blush-pink)", color: "var(--brand-action)" },
  "asset-request": { icon: Laptop, tint: "var(--brand-ice-aqua)", color: "var(--brand-aqua-teal)" },
  "training-request": { icon: GraduationCap, tint: "var(--brand-ice-aqua)", color: "var(--info)" },
  "petty-cash": { icon: Banknote, tint: "var(--brand-mint-green)", color: "var(--success)" },
  "purchase-request": { icon: ShoppingCart, tint: "var(--brand-soft)", color: "var(--brand-action)" },
  "overtime-request": { icon: Clock, tint: "var(--brand-blush-pink)", color: "var(--brand-action)" },
};

const categoryColors: Record<string, { bg: string; color: string }> = {
  HR: { bg: "var(--brand-soft)", color: "var(--brand-action)" },
  Travel: { bg: "var(--brand-mint-green)", color: "var(--success)" },
  Finance: { bg: "var(--attention-soft)", color: "var(--attention)" },
  "IT / Admin": { bg: "var(--brand-ice-aqua)", color: "var(--brand-aqua-teal)" },
  Procurement: { bg: "var(--brand-soft)", color: "var(--brand-action)" },
};

const PAGE_SIZE = 5;

const statusLabel: Record<RequestStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

const statusTone: Record<RequestStatus, "success" | "attention" | "neutral"> = {
  pending: "attention",
  approved: "success",
  rejected: "neutral",
};

function formatMoney(amount: number | null) {
  return amount === null ? "—" : `₱${amount.toLocaleString("en-PH")}`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

type Tab = "directory" | "requests" | "approvals";

export default function FormsPage() {
  const [tab, setTab] = useState<Tab>("directory");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const categories = useMemo(
    () => Array.from(new Set(formTemplates.map((f) => f.category))).sort(),
    [],
  );

  const filteredTemplates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return formTemplates
      .filter((f) => category === "all" || f.category === category)
      .filter((f) => q === "" || f.title.toLowerCase().includes(q));
  }, [query, category]);

  const visibleTemplates = filteredTemplates.slice(0, visibleCount);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Forms</h1>
          <p className={styles.description}>
            Create, manage, and process company forms and requests.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryBtn} title="Not implemented yet">
            Export
          </button>
          <button type="button" className={styles.primaryBtn} title="Not implemented yet">
            + Create Form
          </button>
        </div>
      </div>

      <div className={styles.tabs} role="tablist">
        <button
          type="button"
          className={`${styles.tab} ${tab === "directory" ? styles.isActive : ""}`}
          onClick={() => setTab("directory")}
        >
          Form Directory
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "requests" ? styles.isActive : ""}`}
          onClick={() => setTab("requests")}
        >
          My Requests
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "approvals" ? styles.isActive : ""}`}
          onClick={() => setTab("approvals")}
        >
          Approvals
          {pendingApprovals.length > 0 && (
            <Badge tone="attention">{`${pendingApprovals.length}`}</Badge>
          )}
        </button>
      </div>

      {tab === "directory" && (
        <div className={styles.section}>
          <div className={styles.toolbar}>
            <SearchInput value={query} onChange={setQuery} placeholder="Search forms…" />
            <FilterSelect value={category} onChange={setCategory} label="Filter by category">
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </FilterSelect>
          </div>

          <div className={styles.formList}>
            {visibleTemplates.map((f) => {
              const visual = formVisuals[f.id];
              const Icon = visual.icon;
              const catColor = categoryColors[f.category] ?? categoryColors.HR;
              return (
                <button
                  key={f.id}
                  type="button"
                  className={styles.formRow}
                  title="Not implemented yet"
                >
                  <span
                    className={styles.formIcon}
                    style={{ background: visual.tint, color: visual.color }}
                    aria-hidden="true"
                  >
                    <Icon size={20} />
                  </span>
                  <span className={styles.formRowBody}>
                    <span className={styles.formRowTitle}>{f.title}</span>
                    <span className={styles.formRowDescription}>{f.description}</span>
                  </span>
                  <span
                    className={styles.categoryPill}
                    style={{ background: catColor.bg, color: catColor.color }}
                  >
                    {f.category}
                  </span>
                  <ChevronRight size={16} className={styles.chevronIcon} aria-hidden="true" />
                </button>
              );
            })}
            {filteredTemplates.length === 0 && (
              <p className={styles.empty}>No forms match your search.</p>
            )}
          </div>

          {visibleCount < filteredTemplates.length && (
            <button
              type="button"
              className={styles.loadMoreBtn}
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            >
              <ChevronDown size={14} aria-hidden="true" />
              Load more
            </button>
          )}
        </div>
      )}

      {tab === "requests" && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Type</th>
                <th>Target Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {myRequests.map((r) => (
                <tr key={r.id}>
                  <td className={styles.strong}>{r.type}</td>
                  <td className={styles.muted}>{formatDate(r.targetDate)}</td>
                  <td className={styles.muted}>{formatMoney(r.amount)}</td>
                  <td>
                    <Badge tone={statusTone[r.status]}>{statusLabel[r.status]}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {myRequests.length === 0 && <p className={styles.empty}>You have no requests yet.</p>}
        </div>
      )}

      {tab === "approvals" && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Type</th>
                <th>Submitter</th>
                <th>Department</th>
                <th>Amount</th>
                <th>Target Date</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {pendingApprovals.map((a) => (
                <tr key={a.id}>
                  <td className={styles.strong}>{a.reference}</td>
                  <td className={styles.muted}>{a.type}</td>
                  <td className={styles.muted}>{a.submitter}</td>
                  <td>
                    <Badge>{a.department}</Badge>
                  </td>
                  <td className={styles.muted}>{formatMoney(a.amount)}</td>
                  <td className={styles.muted}>{formatDate(a.targetDate)}</td>
                  <td>
                    <div className={styles.approvalActions}>
                      <button type="button" className={styles.approveBtn} title="Not implemented yet">
                        Approve
                      </button>
                      <button type="button" className={styles.rejectBtn} title="Not implemented yet">
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pendingApprovals.length === 0 && (
            <p className={styles.empty}>No pending approvals.</p>
          )}
        </div>
      )}
    </div>
  );
}
