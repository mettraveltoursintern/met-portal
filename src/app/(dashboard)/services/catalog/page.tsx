"use client";

import { useMemo, useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { ServiceCard } from "@/components/data/ServiceCard";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { services } from "@/lib/fixtures/services";
import styles from "./page.module.css";

type ViewMode = "tile" | "table";

export default function ServicesCatalogPage() {
  const [view, setView] = useState<ViewMode>("tile");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const categories = useMemo(
    () => Array.from(new Set(services.map((s) => s.category))).sort(),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services
      .filter((s) => category === "all" || s.category === category)
      .filter(
        (s) =>
          q === "" ||
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q),
      );
  }, [query, category]);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div>
        <h1 className={styles.title}>Services Offered</h1>
        <p className={styles.description}>
          MET Travel &amp; Tours&apos; core travel, tour, and consultancy services for corporate,
          leisure, education, and government clients.
        </p>
      </div>

      <div className={styles.toolbar}>
        <SearchInput value={query} onChange={setQuery} placeholder="Search services…" />
        <FilterSelect value={category} onChange={setCategory} label="Filter by category">
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </FilterSelect>
        <div className={styles.viewToggle} role="group" aria-label="Switch view">
          <button
            type="button"
            className={`${styles.viewBtn} ${view === "tile" ? styles.viewBtnActive : ""}`}
            onClick={() => setView("tile")}
            aria-label="Tile view"
            aria-pressed={view === "tile"}
          >
            <LayoutGrid size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${styles.viewBtn} ${view === "table" ? styles.viewBtnActive : ""}`}
            onClick={() => setView("table")}
            aria-label="Table view"
            aria-pressed={view === "table"}
          >
            <List size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className={styles.empty}>No services match your search.</p>
      ) : view === "tile" ? (
        <div className={styles.grid}>
          {filtered.map((service, i) => (
            <ServiceCard key={service.id} service={service} index={i} />
          ))}
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Service</th>
                <th>Category</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((service) => (
                <tr key={service.id}>
                  <td className={styles.strong}>{service.title}</td>
                  <td>
                    <Badge>{service.category}</Badge>
                  </td>
                  <td className={styles.muted}>{service.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
