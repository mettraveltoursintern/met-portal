import type { Service } from "@/lib/fixtures/services";
import styles from "./ServiceCard.module.css";

interface ServiceCardProps {
  service: Service;
  onOpen: (service: Service) => void;
}

/** Clean, text-first service card — opens a detail dialog with full info and management actions. */
export function ServiceCard({ service, onOpen }: ServiceCardProps) {
  return (
    <button type="button" className={styles.card} onClick={() => onOpen(service)}>
      {service.image && <img src={service.image} alt="" className={styles.image} />}
      <div className={styles.meta}>
        <span className={styles.category}>{service.category}</span>
        <span className={`${styles.status} ${service.archived ? styles.statusArchived : styles.statusActive}`}>
          {service.archived ? "Archived" : "Active"}
        </span>
      </div>
      <h3 className={styles.title}>{service.title}</h3>
      <p className={styles.description}>{service.description}</p>
    </button>
  );
}
