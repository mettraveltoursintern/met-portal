"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { ServiceCard } from "@/components/data/ServiceCard";
import { services } from "@/lib/fixtures/services";
import styles from "./page.module.css";

export default function ServicesCatalogPage() {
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
        <h1 className={styles.title}>16 Services Offered</h1>
        <p className={styles.description}>
          MET Travel &amp; Tours&apos; core travel, tour, and consultancy services for corporate,
          leisure, education, and government clients.
        </p>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={15} aria-hidden="true" />
          <input
            type="text"
            placeholder="Search services…"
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
      </div>

      {filtered.length === 0 ? (
        <p className={styles.empty}>No services match your search.</p>
      ) : (
        <div className={styles.grid}>
          {filtered.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      )}
    </div>
  );
}
