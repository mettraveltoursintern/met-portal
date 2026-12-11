import { Check, ImageIcon } from "lucide-react";
import { photoCredits, serviceDetails, servicePhoto, serviceSummary } from "@/lib/fixtures/service-details";
import type { Service } from "@/lib/fixtures/services";
import { safeExternalUrl } from "@/lib/demo/records";
import { Modal } from "@/components/ui/Modal";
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
  const photo = servicePhoto(service);
  const detail = serviceDetails[service.id];
  return (
    <Modal
      title={service.title}
      onClose={onClose}
      size="lg"
      subtitle={`${service.category} · ${service.archived ? "Archived" : "Active"}`}
      footer={
        <>
          <button type="button" className={styles.ghostBtn} onClick={onClose}>Close</button>
          <button type="button" className={styles.ghostBtn} onClick={() => onToggleArchive(service)}>
            {service.archived ? "Restore" : "Archive"}
          </button>
          <button type="button" className={styles.primaryBtn} onClick={() => onEdit(service)}>
            Edit service
          </button>
        </>
      }
    >
      <div className={styles.bodyInner}>
        {photo ? (
          <img src={photo} alt="" className={styles.image} />
        ) : (
          <div className={styles.placeholder} role="img" aria-label={`${service.title} — photo pending`}>
            <ImageIcon size={22} aria-hidden="true" />
            <span>Photo pending</span>
          </div>
        )}
        <p className={styles.description}>{serviceSummary(service)}</p>
        <div className={styles.details}>
            {detail?.lists?.length ? (
              detail.lists.map((list) => (
                <section key={list.heading}>
                  <h3 className={styles.moreHeading}>{list.heading}</h3>
                  <ul className={styles.moreList}>
                    {list.items.map((item) => <li key={item}><Check size={15} aria-hidden="true" />{item}</li>)}
                  </ul>
                </section>
              ))
            ) : (
              <p className={styles.moreNote}>A detailed list for this service is pending MET confirmation. Contact the office for current information.</p>
            )}
            {detail && <p className={styles.moreNote}>Information from <a href={detail.source} target="_blank" rel="noopener noreferrer">metholiday.ph</a></p>}
            {!service.image && photoCredits[service.id] && <p className={styles.moreNote}>{photoCredits[service.id]}</p>}
        </div>
        {(profileUrl || photoUrl) && (
          <div className={styles.links}>
            {profileUrl && <a href={profileUrl} target="_blank" rel="noopener noreferrer">Profile PDF</a>}
            {photoUrl && <a href={photoUrl} target="_blank" rel="noopener noreferrer">Photo</a>}
          </div>
        )}
      </div>
    </Modal>
  );
}
