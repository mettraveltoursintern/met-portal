// Demo only: never enumerate arbitrary MET keys or export operational/audit records.
export const DEMO_ACCOUNT_EXPORT_KEYS = ["met-demo-account-v1", "met-demo-account-activity-v1"] as const;

export function collectDemoAccountExport(read: (key: string) => string | null): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  for (const key of DEMO_ACCOUNT_EXPORT_KEYS) {
    const raw = read(key);
    if (raw === null) continue;
    try {
      const rows: unknown = JSON.parse(raw);
      if (!Array.isArray(rows)) continue;
      if (key === "met-demo-account-v1") {
        data[key] = rows.slice(0, 1).filter(row => row && typeof row === "object").map(row => {
          const safe: Record<string, string | boolean> = {};
          for (const field of ["name", "email", "department", "photo"] as const) {
            if (typeof row[field] === "string") safe[field] = row[field];
          }
          for (const field of ["reduceMotion", "compactTables", "darkMode"] as const) {
            if (typeof row[field] === "boolean") safe[field] = row[field];
          }
          return safe;
        });
      } else {
        data[key] = rows.slice(0, 50).filter(row => row && typeof row === "object" &&
          typeof row.id === "string" && typeof row.text === "string" && typeof row.at === "string")
          .map(row => ({ id: row.id, text: row.text, at: row.at }));
      }
    } catch { /* malformed local data is not exported */ }
  }
  return data;
}
