"use client";

import { Fragment, useMemo, useState } from "react";
import {
  Search,
  ChevronDown,
  Mail,
  Phone,
  Users,
  Building2,
  Globe2,
  Handshake,
} from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { MetricCard } from "@/components/data/MetricCard";
import { Badge } from "@/components/ui/Badge";
import { accounts, type AccountCategory } from "@/lib/fixtures/accounts";
import styles from "./page.module.css";

const categories: AccountCategory[] = [
  "Sister Company",
  "Aviation",
  "Education",
  "Government",
  "International",
];

export default function SisterAccountsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | AccountCategory>("all");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const totals = useMemo(
    () => ({
      total: accounts.length,
      sisterCompanies: accounts.filter((a) => a.category === "Sister Company").length,
      majorAccounts: accounts.filter((a) => a.category !== "Sister Company").length,
      // "Partner Organizations" here specifically means international partners —
      // kept distinct from "Major Accounts" so the two metrics don't overlap.
      partnerOrgs: accounts.filter((a) => a.category === "International").length,
    }),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accounts
      .filter((a) => category === "all" || a.category === category)
      .filter((a) => status === "all" || a.status === status)
      .filter(
        (a) =>
          q === "" ||
          a.name.toLowerCase().includes(q) ||
          a.contactPerson.toLowerCase().includes(q),
      );
  }, [query, category, status]);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Sister &amp; Major Accounts</h1>
          <p className={styles.description}>
            Our key partner organizations, sister companies, and major corporate accounts.
          </p>
        </div>
        <button type="button" className={styles.primaryBtn} title="Not implemented yet">
          + Add Account
        </button>
      </div>

      <div className={styles.metrics}>
        <MetricCard icon={Users} value={totals.total} label="Total Accounts" />
        <MetricCard icon={Building2} value={totals.sisterCompanies} label="Sister Companies" tone="success" />
        <MetricCard icon={Handshake} value={totals.majorAccounts} label="Major Accounts" />
        <MetricCard icon={Globe2} value={totals.partnerOrgs} label="Partner Organizations" />
      </div>

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={15} aria-hidden="true" />
          <input
            type="text"
            placeholder="Search accounts…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className={styles.select}
          value={category}
          onChange={(e) => setCategory(e.target.value as typeof category)}
        >
          <option value="all">All Account Types</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          className={styles.select}
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Account Name</th>
              <th>Type</th>
              <th>Relationship</th>
              <th>Contact Person</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((account) => {
              const isExpanded = expandedId === account.id;
              return (
                <Fragment key={account.id}>
                  <tr
                    className={styles.row}
                    onClick={() => setExpandedId(isExpanded ? null : account.id)}
                  >
                    <td>
                      <div className={styles.nameCell}>
                        <span className={styles.avatar} aria-hidden="true">
                          {account.name.charAt(0)}
                        </span>
                        {account.name}
                      </div>
                    </td>
                    <td>
                      <Badge>{account.category}</Badge>
                    </td>
                    <td className={styles.muted}>{account.relationship}</td>
                    <td className={styles.muted}>{account.contactPerson}</td>
                    <td>
                      <Badge tone={account.status === "active" ? "success" : "neutral"}>
                        {account.status === "active" ? "Active" : "Inactive"}
                      </Badge>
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
                      <td colSpan={6}>
                        <div className={styles.detail}>
                          <p>{account.description}</p>
                          <div className={styles.detailContacts}>
                            <span>
                              <Phone size={13} aria-hidden="true" /> {account.contactPhone}
                            </span>
                            <span>
                              <Mail size={13} aria-hidden="true" /> {account.contactEmail}
                            </span>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && <p className={styles.empty}>No accounts match your filters.</p>}
      </div>
    </div>
  );
}
