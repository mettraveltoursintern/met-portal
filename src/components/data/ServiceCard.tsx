import { ImageIcon } from "lucide-react";
import type { Service } from "@/lib/fixtures/services";
import styles from "./ServiceCard.module.css";

interface ServiceCardProps {
  service: Service;
  onOpen: (service: Service) => void;
}

export function ServiceCard({ service, onOpen }: ServiceCardProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      className={styles.card}
      onClick={() => onOpen(service)}
      onKeyDown={e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(service);
        }
      }}
    >
      {service.image ? (
        <img src={service.image} alt="" className={styles.image} />
      ) : (
        <div className={styles.placeholder} role="img" aria-label={`${service.title} — photo pending`}>
          <ImageIcon size={20} aria-hidden="true" />
          <span>Photo pending</span>
        </div>
      )}
      <div className={styles.overlay} aria-hidden="true" />
      <div className={styles.content}>
        <span className={styles.category}>{service.category}</span>
        <h3 className={styles.title}>{service.title}</h3>
        <p className={styles.description}>{service.description}</p>
        <span className={styles.action}>View details</span>
      </div>
    </div>
  );
}
