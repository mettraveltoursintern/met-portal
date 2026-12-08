"use client";

import { useMemo, useState } from "react";
import { LayoutGrid, List, Mail, Phone, UserRound, X } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { accounts, type Account, type AccountCategory } from "@/lib/fixtures/accounts";
import styles from "./page.module.css";

const categories: AccountCategory[] = [
  "Sister Company",
  "Aviation",
  "Education",
  "Government",
  "International",
];

type ViewMode = "table" | "tile";

function ContactCard({ account, onClose }: { account: Account; onClose: () => void }) {
  return (
    <>
      <button type="button" className={styles.panelClose} onClick={onClose} aria-label="Close panel">
        <X size={16} aria-hidden="true" />
      </button>

      <div className={styles.panelHead}>
        <span className={styles.panelAvatar} aria-hidden="true">
          {account.name.charAt(0)}
        </span>
        <div className={styles.panelName}>{account.name}</div>
        <div className={styles.panelPosition}>{account.relationship}</div>
        <div className={styles.panelBadgeRow}>
          <Badge>{account.category}</Badge>
          <Badge tone={account.status === "active" ? "success" : "neutral"}>
            {account.status === "active" ? "Active" : "Inactive"}
          </Badge>
        </div>
      </div>

      <div className={styles.panelSection}>
        <span className={styles.panelSectionTitle}>Overview</span>
        <p className={styles.panelDescription}>{account.description}</p>
      </div>

      <div className={styles.panelSection}>
        <span className={styles.panelSectionTitle}>Contact</span>
        <div className={styles.panelContacts}>
          <span>
            <UserRound size={13} aria-hidden="true" /> {account.contactPerson}
          </span>
          <a href={`tel:${account.contactPhone.replace(/\s/g, "")}`}>
            <Phone size={13} aria-hidden="true" /> {account.contactPhone}
          </a>
          <a href={`mailto:${account.contactEmail}`}>
            <Mail size={13} aria-hidden="true" /> {account.contactEmail}
          </a>
        </div>
      </div>
    </>
  );
}

export default function SisterAccountsPage() {
  const [view, setView] = useState<ViewMode>("table");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | AccountCategory>("all");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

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

  const selectedAccount = accounts.find((a) => a.id === selectedId) ?? null;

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

      <div className={styles.content}>
        <div className={styles.main}>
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
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((account) => {
                    const isSelected = selectedId === account.id;
                    return (
                      <tr
                        key={account.id}
                        className={`${styles.row} ${isSelected ? styles.rowSelected : ""}`}
                      >
                        <td>
                          <button
                            type="button"
                            className={styles.nameCell}
                            onClick={() => setSelectedId(isSelected ? null : account.id)}
                            aria-pressed={isSelected}
                          >
                            <span className={styles.avatar} aria-hidden="true">
                              {account.name.charAt(0)}
                            </span>
                            {account.name}
                          </button>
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
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filtered.length === 0 && (
                <p className={styles.empty}>No accounts match your filters.</p>
              )}
            </div>
          ) : (
            <div className={styles.cardGrid}>
              {filtered.map((account) => {
                const isSelected = selectedId === account.id;
                return (
                  <article
                    key={account.id}
                    className={`${styles.card} ${isSelected ? styles.cardSelected : ""}`}
                  >
                    <span className={styles.cardAvatar} aria-hidden="true">
                      {account.name.charAt(0)}
                    </span>
                    <button
                      type="button"
                      className={styles.cardName}
                      onClick={() => setSelectedId(isSelected ? null : account.id)}
                      aria-pressed={isSelected}
                    >
                      {account.name}
                    </button>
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
                  </article>
                );
              })}
              {filtered.length === 0 && (
                <p className={styles.empty}>No accounts match your filters.</p>
              )}
            </div>
          )}
        </div>

        {selectedAccount && (
          <aside className={styles.panel}>
            <ContactCard account={selectedAccount} onClose={() => setSelectedId(null)} />
          </aside>
        )}
      </div>
    </div>
  );
}
