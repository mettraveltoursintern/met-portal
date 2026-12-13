"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { Download, Eye, FolderLock, Lock, Printer, ShieldAlert, Upload } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import styles from "./File201.module.css";

/**
 * UI ONLY. Nothing here uploads, stores, opens or protects a file, and no
 * permission is checked. Every action stays disabled until a backend with
 * sign-in and secure file storage exists.
 */
type Level = "Restricted" | "Confidential";
type Slot = { title: string; level: Level };

const groups: { title: string; note: string; slots: Slot[] }[] = [
  {
    title: "Employee uploads",
    note: "For the employee to add to their own 201 file.",
    slots: [{ title: "Curriculum vitae (CV)", level: "Restricted" }, { title: "Clearances", level: "Restricted" }],
  },
  {
    title: "HR & Management uploads",
    note: "Intended for HR and authorized Management only.",
    slots: [{ title: "Employment contract", level: "Confidential" }, { title: "Performance evaluation", level: "Confidential" }],
  },
];

const Tag = ({ level }: { level: Level }) => (
  <span className={`${styles.tag} ${level === "Confidential" ? styles.confidential : ""}`}><Lock size={11} aria-hidden="true" />{level}</span>
);

const Locked = ({ label, icon: Icon }: { label: string; icon: typeof Eye }) => (
  <button type="button" className={styles.action} disabled title={`${label} is locked: not available yet`}>
    <Icon size={14} aria-hidden="true" />{label}<Lock size={11} aria-label="locked" />
  </button>
);

function Document({ slot }: { slot: Slot }) {
  return (
    <li className={styles.doc}>
      <div className={styles.docHead}><h4>{slot.title}</h4><Tag level={slot.level} /></div>
      <dl className={styles.meta}>
        <div><dt>File name</dt><dd>—</dd></div>
        <div><dt>File type</dt><dd>—</dd></div>
        <div><dt>Upload date</dt><dd>—</dd></div>
        <div><dt>Status</dt><dd><span className={styles.status}>No file</span></dd></div>
      </dl>
      <div className={styles.actions}>
        <button type="button" className={`${styles.action} ${styles.upload}`} disabled title="Uploading is not available yet"><Upload size={14} aria-hidden="true" />Upload</button>
        <Locked label="View" icon={Eye} />
        <Locked label="Print" icon={Printer} />
        <Locked label="Download" icon={Download} />
      </div>
    </li>
  );
}

const marks = ["Viewer name", "IP address", "Viewing timestamp"];

function Viewer({ owner, onClose }: { owner: string; onClose: () => void }) {
  return (
    <Modal title="Restricted document viewer" subtitle={`${owner} · layout preview`} size="lg" icon={<ShieldAlert size={19} aria-hidden="true" />} onClose={onClose}>
      <div className={styles.viewer}>
        <div className={styles.banner}><Lock size={14} aria-hidden="true" />Confidential — restricted to authorized viewers</div>
        <div className={styles.actions}><Locked label="Print" icon={Printer} /><Locked label="Download" icon={Download} /></div>
        <div className={styles.page}>
          <div className={styles.watermark} aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => <span key={i}>[Viewer name] · [IP address] · [Viewing timestamp]</span>)}
          </div>
          <p>No document is connected.</p>
        </div>
        <dl className={styles.meta}>
          {marks.map((mark) => <div key={mark}><dt>{mark}</dt><dd>Not captured yet</dd></div>)}
        </dl>
        <p className={styles.notice}>Screenshots and photos of the screen cannot be completely prevented. The watermark is meant to discourage copying and help trace it.</p>
      </div>
    </Modal>
  );
}

export function File201Button({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const [viewer, setViewer] = useState(false);
  return (
    <>
      <button type="button" className={styles.action} onClick={() => setOpen(true)}><FolderLock size={14} aria-hidden="true" />Open 201 file</button>
      {/* Portalled so these popups sit above the employee popup that holds the button. */}
      {open && createPortal(
        <Modal title="201 file" subtitle={name} size="lg" icon={<FolderLock size={19} aria-hidden="true" />} onClose={() => setOpen(false)}>
          <div className={styles.file}>
            <p className={styles.notice}><strong>Preview only.</strong> Uploading, viewing, printing and downloading do not work yet, and access is not enforced. They need sign-in and secure file storage.</p>
            {groups.map((group) => (
              <section key={group.title}>
                <h3>{group.title}</h3>
                <p className={styles.note}>{group.note}</p>
                <ul>{group.slots.map((slot) => <Document key={slot.title} slot={slot} />)}</ul>
              </section>
            ))}
            <button type="button" className={`${styles.action} ${styles.preview}`} onClick={() => setViewer(true)}><Eye size={14} aria-hidden="true" />Preview restricted viewer layout</button>
          </div>
        </Modal>,
        document.body,
      )}
      {viewer && createPortal(<Viewer owner={name} onClose={() => setViewer(false)} />, document.body)}
    </>
  );
}
