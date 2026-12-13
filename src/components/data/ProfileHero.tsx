import type { ReactNode } from "react";
import { ExternalLink, Mail, Phone } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import styles from "./ProfileHero.module.css";

const first = (value = "") => value.split("\n").map((v) => v.trim()).filter(Boolean)[0] || "";

/** Centred identity header for contact popups: avatar, badge, name, role and quick actions. */
export function ProfileHero({ initials, name, badge, role, bio, phone, email, link }: {
  initials: string;
  name: string;
  badge?: string;
  role?: ReactNode;
  bio?: ReactNode;
  phone?: string;
  email?: string;
  link?: string | null;
}) {
  const tel = first(phone);
  const mail = first(email);
  return (
    <div className={styles.hero}>
      <span className={styles.avatar} aria-hidden="true">{initials}</span>
      {badge && <StatusBadge status={badge} />}
      <h2 className={styles.name}>{name}</h2>
      {role && <p className={styles.role}>{role}</p>}
      {bio && <p className={styles.bio}>{bio}</p>}
      <div className={styles.actions}>
        {tel ? <a href={"tel:" + tel.replace(/[^\d+]/g, "")} aria-label={`Call ${name}`} title={tel}><Phone size={18} aria-hidden="true" /></a> : <span title="No phone"><Phone size={18} aria-hidden="true" /></span>}
        {mail ? <a href={"mailto:" + mail} aria-label={`Email ${name}`} title={mail}><Mail size={18} aria-hidden="true" /></a> : <span title="No email"><Mail size={18} aria-hidden="true" /></span>}
        {link && <a href={link} target="_blank" rel="noopener noreferrer" aria-label={`Open document for ${name}`} title="Open document"><ExternalLink size={18} aria-hidden="true" /></a>}
      </div>
    </div>
  );
}

/** Two equal footer buttons: Message (when there is an email) and Edit. */
export function ProfileButtons({ email, onEdit, onClose }: { email?: string; onEdit: () => void; onClose: () => void }) {
  const mail = first(email);
  return (
    <div className={styles.buttons}>
      {mail ? <a className={styles.outline} href={"mailto:" + mail}>Message</a> : <button type="button" data-dismiss="" className={styles.outline} onClick={onClose}>Close</button>}
      <button type="button" className={styles.solid} onClick={onEdit}>Edit</button>
    </div>
  );
}
