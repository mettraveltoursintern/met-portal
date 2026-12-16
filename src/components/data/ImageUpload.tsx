"use client";
import { useRef, useState } from "react";
import { CheckCircle2, Trash2, Upload } from "lucide-react";
import styles from "./ImageUpload.module.css";

const MAX_SIDE = 800;

// Downscale in the browser so the stored data URL stays small enough for localStorage.
export function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) { URL.revokeObjectURL(url); reject(new Error("Canvas unavailable")); return; }
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.78));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Unreadable image")); };
    img.src = url;
  });
}

const fmtSize = (bytes: number) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

export function ImageUpload({ label, value, onChange, help }: { label: string; value: string; onChange: (v: string) => void; help?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);
  const [name, setName] = useState("");

  async function pick(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError("Choose an image file (JPG, PNG or WebP)."); return; }
    if (file.size > 10 * 1024 * 1024) { setError("Image is too large. Choose one under 10 MB."); return; }
    try { onChange(await readImage(file)); setName(file.name); setError(""); }
    catch { setError("That image could not be read. Try another file."); }
  }

  // A data URL is ~4/3 the size of its bytes.
  const stored = value ? Math.round((value.length * 3) / 4) : 0;

  return (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      <div
        className={`${styles.zone} ${over ? styles.zoneOver : ""}`}
        aria-invalid={error ? "true" : undefined}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); void pick(e.dataTransfer.files?.[0]); }}
      >
        <button type="button" className={`${styles.upload} ${styles.upload}`} onClick={() => input.current?.click()}>
          <Upload size={18} aria-hidden="true" /> {value ? "Replace" : "Upload"}
        </button>
        <strong className={styles.zoneTitle}>Choose a file or drag &amp; drop it here</strong>
        <span className={styles.zoneHint}>JPG, PNG or WebP · maximum 10 MB</span>
      </div>
      {value && (
        <div className={styles.file}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className={styles.thumb} />
          <div className={styles.fileInfo}>
            <strong className={styles.fileName}>{name || "Document photo"}</strong>
            <span className={styles.fileMeta}>
              {fmtSize(stored)} <i aria-hidden="true">•</i>
              <span className={styles.done}><CheckCircle2 size={14} aria-hidden="true" /> Completed</span>
            </span>
          </div>
          <button type="button" className={`${styles.trash} ${styles.trash}`} aria-label="Remove photo" onClick={() => { onChange(""); setName(""); }}>
            <Trash2 size={17} aria-hidden="true" />
          </button>
        </div>
      )}
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
      {help && !error && <small className={styles.help}>{help}</small>}
      {error && <small className={styles.error} role="alert">{error}</small>}
    </div>
  );
}
