import { ImageIcon, X } from "lucide-react";
import type { Service } from "@/lib/fixtures/services";
import { safeExternalUrl } from "@/lib/demo/records";
import styles from "./ServiceDetailDialog.module.css";

interface ServiceDetailDialogProps {
  service: Service;
  onClose: () => void;
  onEdit: (service: Service) => void;
  onToggleArchive: (service: Service) => void;
}

export function ServiceDetailDialog({ service, onClose, onEdit, onToggleArchive }: ServiceDetailDialogProps) {
  const profileUrl = safeExternalUrl(service.profileUrl || "");
  const photoUrl = safeExternalUrl(service.photoUrl || "");
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-label={service.title} onClick={e => e.stopPropagation()}>
        <div className={styles.hero}>
          {service.image ? (
            <img src={service.image} alt="" className={styles.image} />
          ) : (
            <div className={styles.placeholder} role="img" aria-label={`${service.title} — photo pending`}>
              <ImageIcon size={20} aria-hidden="true" />
              <span>Photo pending</span>
            </div>
          )}
          <div className={styles.overlayShade} aria-hidden="true" />
          <button type="button" className={styles.closeBtn} aria-label="Close" onClick={onClose}>
            <X size={16} aria-hidden="true" />
          </button>
          <div className={styles.heroContent}>
            <div className={styles.meta}>
              <span className={styles.category}>{service.category}</span>
              <span className={`${styles.status} ${service.archived ? styles.statusArchived : styles.statusActive}`}>
                {service.archived ? "Archived" : "Active"}
              </span>
            </div>
            <h2 className={styles.title}>{service.title}</h2>
          </div>
        </div>
        <div className={styles.body}>
          <p className={styles.description}>{service.description}</p>
          {(profileUrl || photoUrl) && (
            <div className={styles.links}>
              {profileUrl && <a href={profileUrl} target="_blank" rel="noopener noreferrer">Profile PDF</a>}
              {photoUrl && <a href={photoUrl} target="_blank" rel="noopener noreferrer">Photo</a>}
            </div>
          )}
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.ghostBtn} onClick={() => onToggleArchive(service)}>
            {service.archived ? "Restore" : "Archive"}
          </button>
          <button type="button" className={styles.primaryBtn} onClick={() => onEdit(service)}>
            Edit service
          </button>
        </div>
      </div>
    </div>
  );
}
