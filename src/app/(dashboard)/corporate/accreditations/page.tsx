"use client";

import { useMemo, useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { CertificateCard } from "@/components/data/CertificateCard";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { accreditationDocuments } from "@/lib/fixtures/accreditations";
import styles from "./page.module.css";

const statusLabel: Record<string, string> = {
  active: "Active / Valid",
  expiring: "Expiring Soon",
  expired: "Expired",
};

const statusTone: Record<string, "success" | "attention"> = {
  active: "success",
  expiring: "attention",
  expired: "attention",
};

type ViewMode = "grid" | "list";

export default function AccreditationsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [view, setView] = useState<ViewMode>("grid");

  const categories = useMemo(
    () => Array.from(new Set(accreditationDocuments.map((doc) => doc.category))).sort(),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accreditationDocuments
      .filter((doc) => category === "all" || doc.category === category)
      .filter((doc) => status === "all" || doc.status === status)
      .filter(
        (doc) =>
          q === "" ||
          doc.title.toLowerCase().includes(q) ||
          doc.issuingBody.toLowerCase().includes(q) ||
          doc.referenceNumber.toLowerCase().includes(q),
      )
      .sort((a, b) => a.validUntil.localeCompare(b.validUntil));
  }, [query, category, status]);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Accreditations & Permits</h1>
          <p className={styles.description}>
            Official government and industry accreditations, business permits, and operational
            certificates of MET Travel &amp; Tours.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryBtn} title="Not implemented yet">
            Export as PDF
          </button>
          <button type="button" className={styles.primaryBtn} title="Not implemented yet">
            + Add Document
          </button>
        </div>
      </div>

      <div className={styles.toolbar}>
        <SearchInput value={query} onChange={setQuery} placeholder="Search documents…" />

        <FilterSelect value={category} onChange={setCategory} label="Filter by category">
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </FilterSelect>

        <FilterSelect value={status} onChange={setStatus} label="Filter by status">
          <option value="all">All Statuses</option>
          <option value="active">Active / Valid</option>
          <option value="expiring">Expiring Soon</option>
          <option value="expired">Expired</option>
        </FilterSelect>

        <div className={styles.viewToggle} role="group" aria-label="Switch view">
          <button
            type="button"
            className={`${styles.viewBtn} ${view === "list" ? styles.viewBtnActive : ""}`}
            onClick={() => setView("list")}
            aria-label="Table view"
            aria-pressed={view === "list"}
          >
            <List size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${styles.viewBtn} ${view === "grid" ? styles.viewBtnActive : ""}`}
            onClick={() => setView("grid")}
            aria-label="Tile view"
            aria-pressed={view === "grid"}
          >
            <LayoutGrid size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className={styles.empty}>No documents match your filters.</p>
      ) : view === "grid" ? (
        <div className={styles.grid}>
          {filtered.map((doc) => (
            <CertificateCard key={doc.id} document={doc} />
          ))}
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Document</th>
                <th>Issuing Body</th>
                <th>Reference No.</th>
                <th>Category</th>
                <th>Valid Until</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((doc) => (
                <tr key={doc.id}>
                  <td className={styles.strong}>{doc.title}</td>
                  <td className={styles.muted}>{doc.issuingBody}</td>
                  <td className={styles.muted}>{doc.referenceNumber}</td>
                  <td>
                    <Badge>{doc.category}</Badge>
                  </td>
                  <td className={styles.muted}>
                    {new Date(doc.validUntil).toLocaleDateString("en-PH", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td>
                    <Badge tone={statusTone[doc.status]}>{statusLabel[doc.status]}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
