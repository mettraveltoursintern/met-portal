"use client";

import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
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
        <button type="button" className={styles.primaryBtn} title="Not implemented yet">
          + Create Form
        </button>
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

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Form Template</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filteredTemplates.map((f) => (
                  <tr key={f.id} className={styles.row} title="Not implemented yet">
                    <td className={styles.strong}>{f.title}</td>
                    <td>
                      <Badge>{f.category}</Badge>
                    </td>
                    <td className={styles.muted}>{f.description}</td>
                    <td>
                      <ChevronRight size={16} className={styles.chevronIcon} aria-hidden="true" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredTemplates.length === 0 && (
              <p className={styles.empty}>No forms match your search.</p>
            )}
          </div>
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
