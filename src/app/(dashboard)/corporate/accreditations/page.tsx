"use client";

import { useMemo, useState } from "react";
import { FileStack, CheckCircle2, Clock, XCircle, Search, LayoutGrid, List } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { MetricCard } from "@/components/data/MetricCard";
import { CertificateCard } from "@/components/data/CertificateCard";
import { accreditationDocuments } from "@/lib/fixtures/accreditations";
import styles from "./page.module.css";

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

  // Metric totals always reflect the full set, never the filtered view —
  // a filter must not change a total in a misleading way (master brief 7.2).
  const totals = useMemo(
    () => ({
      total: accreditationDocuments.length,
      active: accreditationDocuments.filter((d) => d.status === "active").length,
      expiring: accreditationDocuments.filter((d) => d.status === "expiring").length,
      expired: accreditationDocuments.filter((d) => d.status === "expired").length,
    }),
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
        <button type="button" className={styles.primaryBtn} title="Not implemented yet">
          + Add Document
        </button>
      </div>

      <div className={styles.metrics}>
        <MetricCard icon={FileStack} value={totals.total} label="Total Documents" />
        <MetricCard icon={CheckCircle2} value={totals.active} label="Active / Valid" tone="success" />
        <MetricCard
          icon={Clock}
          value={totals.expiring}
          label="Expiring Soon (≤ 90 days)"
          tone="attention"
        />
        <MetricCard
          icon={XCircle}
          value={totals.expired}
          label="Expired / For Renewal"
          tone="attention"
        />
      </div>

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={15} aria-hidden="true" />
          <input
            type="text"
            placeholder="Search documents…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <select
          className={styles.select}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select className={styles.select} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="active">Active / Valid</option>
          <option value="expiring">Expiring Soon</option>
          <option value="expired">Expired</option>
        </select>

        <div className={styles.viewToggle}>
          <button
            type="button"
            className={view === "grid" ? styles.isActive : ""}
            aria-label="Grid view"
            onClick={() => setView("grid")}
          >
            <LayoutGrid size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={view === "list" ? styles.isActive : ""}
            aria-label="List view"
            onClick={() => setView("list")}
          >
            <List size={16} aria-hidden="true" />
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
        <div className={styles.list}>
          {filtered.map((doc) => (
            <CertificateCard key={doc.id} document={doc} />
          ))}
        </div>
      )}
    </div>
  );
}
