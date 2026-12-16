"use client";
import {Select} from "@/components/ui/Select";
import { useState, type FormEvent } from "react";
import { ImageUpload } from "./ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { safeExternalUrl } from "@/lib/demo/records";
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

const NEW_CATEGORY = "__new__";

export function EditServiceDialog({ isNew, initial, categories, message, onCancel, onSave }: EditServiceDialogProps) {
  const [form, setForm] = useState(initial);
  const [newCategory, setNewCategory] = useState(false);
  const [fieldError, setFieldError] = useState<{ key: string; text: string } | null>(null);

  function change<K extends keyof ServiceFormValues>(key: K, value: ServiceFormValues[K]) {
    setForm(old => ({ ...old, [key]: value }));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) { setFieldError({ key: "title", text: "Service title is required." }); return; }
    if (!form.category.trim()) { setFieldError({ key: "category", text: "Category is required." }); return; }
    if (form.profileUrl.trim() && !safeExternalUrl(form.profileUrl.trim())) { setFieldError({ key: "profileUrl", text: "Use a public HTTPS URL for the profile PDF." }); return; }
    if (form.photoUrl.trim() && !safeExternalUrl(form.photoUrl.trim())) { setFieldError({ key: "photoUrl", text: "Use a public HTTPS URL for the photo." }); return; }
    setFieldError(null);
    onSave(form);
  }

  return (
    <Modal
      title={isNew ? "Add service" : "Edit service"}
      subtitle={isNew ? "Add a service to the catalog." : "Update this service's details."}
      onClose={onCancel}
      footer={
        <>
          <button type="button" className={styles.ghostBtn} onClick={onCancel}>Cancel</button>
          <button type="submit" form="edit-service-form" className={styles.primaryBtn}>Save Changes</button>
        </>
      }
    >
      <form id="edit-service-form" className={styles.form} onSubmit={submit} noValidate>
        <ImageUpload label="Service image" value={form.image} onChange={v => change("image", v)} help="Shown on the service card and in its details." />

        <div className={styles.fields}>
          <label>
            Service title *
            <input value={form.title} required maxLength={150} onChange={e => change("title", e.target.value)} />
            {fieldError?.key === "title" && <p role="alert" className={styles.fieldError}>{fieldError.text}</p>}
          </label>
          <label>
            Category *
            <Select
              required
              value={newCategory ? NEW_CATEGORY : form.category}
              onChange={e => {
                if (e.target.value === NEW_CATEGORY) { setNewCategory(true); change("category", ""); }
                else { setNewCategory(false); change("category", e.target.value); }
              }}
            >
              <option value="">Select category</option>
              {Array.from(new Set([...categories, form.category].filter(Boolean))).map(c => <option key={c} value={c}>{c}</option>)}
              <option value={NEW_CATEGORY}>+ New category…</option>
            </Select>
            {newCategory && (
              <input value={form.category} required autoFocus maxLength={120} placeholder="Name the new category" onChange={e => change("category", e.target.value)} />
            )}
            {fieldError?.key === "category" && <p role="alert" className={styles.fieldError}>{fieldError.text}</p>}
          </label>
          <label>
            Public profile PDF URL
            <input type="url" value={form.profileUrl} maxLength={2048} onChange={e => change("profileUrl", e.target.value)} />
            {fieldError?.key === "profileUrl" && <p role="alert" className={styles.fieldError}>{fieldError.text}</p>}
          </label>
          <label>
            Public photo URL
            <input type="url" value={form.photoUrl} maxLength={2048} onChange={e => change("photoUrl", e.target.value)} />
            {fieldError?.key === "photoUrl" && <p role="alert" className={styles.fieldError}>{fieldError.text}</p>}
          </label>
        </div>
        <label>
          Description
          <textarea value={form.description} maxLength={2000} onChange={e => change("description", e.target.value)} />
        </label>

        {message && <p role="alert" className={styles.message}>{message}</p>}
      </form>
    </Modal>
  );
}
