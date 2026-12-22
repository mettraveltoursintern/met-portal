"use client";
import { useEffect } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import type { Service } from "@/lib/fixtures/services";
import { ServiceDetailBody } from "./ServiceDetailDialog";
import styles from "./ServicePage.module.css";

/** A service as a page of its own (phones). Edit and archive are the catalog's existing actions. */
export function ServicePage({ service, related, onBack, onSelect, onEdit, onToggleArchive }: {
  service: Service;
  related: Service[];
  onBack: () => void;
  onSelect: (service: Service) => void;
  onEdit: (service: Service) => void;
  onToggleArchive: (service: Service) => void;
}) {
  useEffect(() => {
    const before = document.title;
    document.title = `${service.title} · MET Company Portal`;
    window.scrollTo(0, 0);
    return () => { document.title = before; };
  }, [service.id, service.title]);
  const others = related.filter((item) => item.id !== service.id);
  return (
    <article className={`${styles.page} page-enter`}>
      <button type="button" className={styles.back} onClick={onBack}><ArrowLeft size={18} aria-hidden="true" />Services Offered</button>
      <header>
        <h1>{service.title}</h1>
        <div className={styles.meta}><span>{service.category}</span><span>{service.archived ? "Archived" : "Active"}</span></div>
      </header>
      <ServiceDetailBody service={service} />
      {others.length > 0 && (
        <section className={styles.more}>
          <h2>More in {service.category}</h2>
          <ul>{others.map((item) => <li key={item.id}><button type="button" onClick={() => onSelect(item)}>{item.title}<ChevronRight size={16} aria-hidden="true" /></button></li>)}</ul>
        </section>
      )}
      <div className={styles.actions}>
        <button type="button" onClick={() => onToggleArchive(service)}>{service.archived ? "Restore" : "Archive"}</button>
        <button type="button" className={styles.primary} onClick={() => onEdit(service)}>Edit service</button>
      </div>
    </article>
  );
}
