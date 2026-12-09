"use client";
import { useRef, useState, type FormEvent } from "react";
import { ImageIcon, X } from "lucide-react";
import styles from "./EditServiceDialog.module.css";

export interface ServiceFormValues {
  title: string;
  category: string;
  description: string;
  profileUrl: string;
  photoUrl: string;
  image: string;
}

interface EditServiceDialogProps {
  isNew: boolean;
  initial: ServiceFormValues;
  categories: string[];
  message: string;
  onCancel: () => void;
  onSave: (values: ServiceFormValues) => void;
}

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export function EditServiceDialog({ isNew, initial, categories, message, onCancel, onSave }: EditServiceDialogProps) {
  const [form, setForm] = useState(initial);
  const [imageError, setImageError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function change<K extends keyof ServiceFormValues>(key: K, value: ServiceFormValues[K]) {
    setForm(old => ({ ...old, [key]: value }));
  }

  function pickImage(file: File) {
    if (!file.type.startsWith("image/")) { setImageError("Choose an image file."); return; }
    if (file.size > MAX_IMAGE_BYTES) { setImageError("Image must be 2 MB or smaller."); return; }
    setImageError("");
    const reader = new FileReader();
    reader.onload = () => change("image", String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    onSave(form);
  }

  return (
    <div className={styles.overlay} onClick={onCancel}>
      <form className={styles.dialog} onClick={e => e.stopPropagation()} onSubmit={submit}>
        <div className={styles.header}>
          <h2 className={styles.title}>{isNew ? "Add service" : "Edit service"}</h2>
          <button type="button" className={styles.closeBtn} aria-label="Close" onClick={onCancel}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <label className={styles.imagePicker} onClick={() => fileRef.current?.click()}>
          {form.image ? (
            <img src={form.image} alt="" className={styles.imagePreview} />
          ) : (
            <span className={styles.imagePlaceholder}>
              <ImageIcon size={20} aria-hidden="true" />
              Upload service image
            </span>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className={styles.fileInput}
            onChange={e => { const f = e.target.files?.[0]; if (f) pickImage(f); }}
          />
        </label>
        {form.image && (
          <button type="button" className={styles.removeImage} onClick={() => change("image", "")}>
            Remove image
          </button>
        )}
        {imageError && <p className={styles.error}>{imageError}</p>}

        <div className={styles.fields}>
          <label>
            Service title
            <input value={form.title} required maxLength={150} onChange={e => change("title", e.target.value)} />
          </label>
          <label>
            Category
            <input list="service-categories" value={form.category} required maxLength={120} onChange={e => change("category", e.target.value)} />
            <datalist id="service-categories">{categories.map(c => <option key={c} value={c} />)}</datalist>
          </label>
          <label>
            Public profile PDF URL
            <input value={form.profileUrl} maxLength={2048} onChange={e => change("profileUrl", e.target.value)} />
          </label>
          <label>
            Public photo URL
            <input value={form.photoUrl} maxLength={2048} onChange={e => change("photoUrl", e.target.value)} />
          </label>
        </div>
        <label>
          Description
          <textarea value={form.description} maxLength={2000} onChange={e => change("description", e.target.value)} />
        </label>

        {message && <p role="status" className={styles.message}>{message}</p>}

        <div className={styles.actions}>
          <button type="button" className={styles.ghostBtn} onClick={onCancel}>Cancel</button>
          <button type="submit" className={styles.primaryBtn}>Save Changes</button>
        </div>
      </form>
    </div>
  );
}
