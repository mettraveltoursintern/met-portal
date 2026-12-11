import type { Service } from "@/lib/fixtures/services";
import type { ServiceFormValues } from "@/components/data/EditServiceDialog";
import { safeExternalUrl } from "./records";

export const blankService: ServiceFormValues = { title: "", category: "", description: "", profileUrl: "", photoUrl: "", image: "" };

/** Validates the service form and builds the record, shared by the catalog and the service pages. */
export function buildService(values: ServiceFormValues, rows: Service[], editId: string | null): { record?: Service; error?: string } {
  const title = values.title.trim();
  const category = values.category.trim();
  const profileUrl = values.profileUrl.trim() ? safeExternalUrl(values.profileUrl.trim()) : "";
  const photoUrl = values.photoUrl.trim() ? safeExternalUrl(values.photoUrl.trim()) : "";
  if (!title || !category || profileUrl === null || photoUrl === null || rows.some((x) => x.id !== editId && x.title.toLowerCase() === title.toLowerCase())) {
    return { error: "Enter a unique service title, category and valid HTTPS URLs if supplied." };
  }
  const old = rows.find((x) => x.id === editId);
  return { record: { id: old?.id || crypto.randomUUID(), title, category, description: values.description.trim(), profileUrl, photoUrl, image: values.image, archived: old?.archived || false } };
}
