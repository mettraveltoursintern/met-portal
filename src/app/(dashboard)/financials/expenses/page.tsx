"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Receipt, Wallet, ReceiptText } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { MetricCard } from "@/components/data/MetricCard";
import { DonutChart } from "@/components/data/DonutChart";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { expenses, expenseCategories } from "@/lib/fixtures/expenses";
import styles from "./page.module.css";

const categoryColors: Record<string, string> = {
  Travel: "var(--brand)",
  "Office & Admin": "var(--brand-aqua-teal)",
  Marketing: "var(--brand-blush-pink)",
  "Training & Dev.": "var(--brand-mint-green)",
  Operations: "var(--brand-action)",
};

function formatMoney(amount: number) {
  return `₱${amount.toLocaleString("en-PH")}`;
}

export default function ExpensesPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [showPending, setShowPending] = useState(true);

  const posted = useMemo(() => expenses.filter((e) => e.status === "posted"), []);
  const pending = useMemo(() => expenses.filter((e) => e.status === "pending"), []);

  const totals = useMemo(() => {
    const total = posted.reduce((sum, e) => sum + e.amount, 0);
    return {
      total,
      count: posted.length,
      average: posted.length === 0 ? 0 : total / posted.length,
    };
  }, [posted]);

  const bySegment = useMemo(() => {
    return expenseCategories
      .map((c) => ({
        label: c,
        value: posted.filter((e) => e.category === c).reduce((sum, e) => sum + e.amount, 0),
        color: categoryColors[c],
      }))
      .filter((s) => s.value > 0);
  }, [posted]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return expenses
      .filter((e) => category === "all" || e.category === category)
      .filter((e) => q === "" || e.description.toLowerCase().includes(q))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [query, category]);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Expenses</h1>
          <p className={styles.description}>
            Track, manage, and approve company expenses.
          </p>
        </div>
        <button type="button" className={styles.primaryBtn} title="Not implemented yet">
          + New Expense
        </button>
      </div>

      <div className={styles.metrics}>
        <MetricCard icon={Wallet} value={formatMoney(totals.total)} label="Total Expenses (Posted)" />
        <MetricCard icon={ReceiptText} value={totals.count} label="Transactions" />
        <MetricCard
          icon={Receipt}
          value={formatMoney(totals.average)}
          label="Average Expense"
        />
      </div>

      {pending.length > 0 && (
        <div className={styles.pendingCard}>
          <button
            type="button"
            className={styles.pendingHeader}
            onClick={() => setShowPending((v) => !v)}
            aria-expanded={showPending}
          >
            <span>
              Pending Approvals <Badge tone="attention">{`${pending.length}`}</Badge>
            </span>
            {showPending ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          {showPending && (
            <ul className={styles.pendingList}>
              {pending.map((e) => (
                <li key={e.id}>
                  <span className={styles.pendingDesc}>{e.description}</span>
                  <span className={styles.pendingMeta}>{e.department}</span>
                  <span className={styles.pendingAmount}>{formatMoney(e.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className={styles.summaryRow}>
        <div className={styles.summaryCard}>
          <p className={styles.cardTitle}>Spending by Category</p>
          <DonutChart
            segments={bySegment}
            centerLabel="Posted"
            centerValue={formatMoney(totals.total)}
          />
        </div>

        <div className={styles.summaryCard}>
          <p className={styles.cardTitle}>Recent Expenses</p>
          <ul className={styles.recentList}>
            {expenses
              .slice()
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, 5)
              .map((e) => (
                <li key={e.id} className={styles.recentRow}>
                  <span
                    className={styles.recentDot}
                    style={{ background: categoryColors[e.category] }}
                    aria-hidden="true"
                  />
                  <span className={styles.recentBody}>
                    <span className={styles.recentDesc}>{e.description}</span>
                    <span className={styles.recentMeta}>
                      {e.department} ·{" "}
                      {new Date(e.date).toLocaleDateString("en-PH", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </span>
                  <span className={e.status === "pending" ? styles.amountPending : styles.amount}>
                    {formatMoney(e.amount)}
                  </span>
                </li>
              ))}
          </ul>
        </div>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>All Expenses</h2>
          <div className={styles.toolbar}>
            <SearchInput value={query} onChange={setQuery} placeholder="Search expenses…" />
            <FilterSelect value={category} onChange={setCategory} label="Filter by category">
              <option value="all">All Categories</option>
              {expenseCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </FilterSelect>
          </div>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Department</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.id}>
                  <td className={styles.muted}>
                    {new Date(e.date).toLocaleDateString("en-PH", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td className={styles.strong}>{e.description}</td>
                  <td>
                    <Badge>{e.category}</Badge>
                  </td>
                  <td className={styles.muted}>{e.department}</td>
                  <td className={styles.strong}>{formatMoney(e.amount)}</td>
                  <td>
                    <Badge tone={e.status === "posted" ? "success" : "attention"}>
                      {e.status === "posted" ? "Posted" : "Pending"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && <p className={styles.empty}>No expenses match your filters.</p>}
        </div>
      </div>
    </div>
  );
}
