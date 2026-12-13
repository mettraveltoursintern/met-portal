"use client";
import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Maximize2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import styles from "./Zoomable.module.css";

/** On phones, tapping a picture opens it full screen; tap again to magnify. Desktop is unaffected. */
export function Zoomable({ src, alt, children }: { src: string; alt: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [large, setLarge] = useState(false);
  return (
    <>
      <button type="button" className={styles.trigger} aria-label={`Enlarge ${alt}`} onClick={() => { if (window.matchMedia("(max-width: 650px)").matches) { setLarge(false); setOpen(true); } }}>
        {children}
        <span className={styles.hint} aria-hidden="true"><Maximize2 size={15} /></span>
      </button>
      {open && createPortal(
        <Modal title={alt} subtitle="Tap the picture to magnify" size="xl" onClose={() => setOpen(false)}>
          <div className={styles.stage} onClick={() => setLarge((v) => !v)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt} className={large ? styles.large : styles.fit} />
          </div>
        </Modal>,
        document.body,
      )}
    </>
  );
}
