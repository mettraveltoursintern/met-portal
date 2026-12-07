"use client";

import { Fragment, useMemo, useState } from "react";
import { ChevronDown, LayoutGrid, List, Mail, Phone } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { accounts, type AccountCategory } from "@/lib/fixtures/accounts";
import styles from "./page.module.css";

const categories: AccountCategory[] = [
  "Sister Company",
  "Aviation",
  "Education",
  "Government",
  "International",
];

type ViewMode = "table" | "tile";

export default function SisterAccountsPage() {
  const [view, setView] = useState<ViewMode>("table");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | AccountCategory>("all");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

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
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryBtn} title="Not implemented yet">
            Export
          </button>
          <button type="button" className={styles.primaryBtn} title="Not implemented yet">
            + Add Account
          </button>
        </div>
      </div>

      <div className={styles.toolbar}>
        <SearchInput value={query} onChange={setQuery} placeholder="Search accounts…" />
        <FilterSelect
          value={category}
          onChange={(v) => setCategory(v as typeof category)}
          label="Filter by account type"
        >
          <option value="all">All Account Types</option>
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
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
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
      ) : (
        <div className={styles.cardGrid}>
          {filtered.map((account) => {
            const isExpanded = expandedId === account.id;
            return (
              <article
                key={account.id}
                className={`${styles.card} ${isExpanded ? styles.cardSelected : ""}`}
                onClick={() => setExpandedId(isExpanded ? null : account.id)}
              >
                <span className={styles.cardAvatar} aria-hidden="true">
                  {account.name.charAt(0)}
                </span>
                <div className={styles.cardName}>{account.name}</div>
                <div className={styles.cardBadgeRow}>
                  <Badge>{account.category}</Badge>
                  <Badge tone={account.status === "active" ? "success" : "neutral"}>
                    {account.status === "active" ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <div className={styles.cardMeta}>
                  <span>{account.relationship}</span>
                  <span>{account.contactPerson}</span>
                </div>
                {isExpanded && (
                  <div className={styles.cardDetail}>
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
                )}
              </article>
            );
          })}
          {filtered.length === 0 && <p className={styles.empty}>No accounts match your filters.</p>}
        </div>
      )}
    </div>
  );
}
