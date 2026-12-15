/* One way to word placeholders: "Enter ..." for typing, "Select ..." for choosing, "Search ..." for finding. */

/** A field label as the short noun phrase a placeholder can use: "Total price (PHP) *" becomes "total price". */
export function phrase(label: string) {
  let t = label.replace(/\*/g, "").replace(/\s*\([^)]*\)/g, "").replace(/\s*[—–-]\s*(optional|required).*$/i, "").replace(/\s{2,}/g, " ").trim();
  const parts = t.split(/\s+\/\s+/);
  if (parts.length > 1) t = parts[0];
  return t.split(" ").map((w) => (/^[A-Z]{2,}[A-Za-z]*$/.test(w) || /[A-Z].*[A-Z]/.test(w) ? w : w.toLowerCase())).join(" ");
}

const MONEY = /\b(php|usd|amount|cost|price|fee|rate|total|budget|salary|spend|payment|balance|deposit|value)\b/i;
const PERCENT = /%|\bpercent/i;
const COUNT = /\b(qty|quantity|units|count|pax|headcount|seats|nights|number of)\b/i;
const DURATION = /\b(hours?|days?|minutes?|duration)\b/i;

/** The placeholder for an empty field, from what kind of field it is and what its label says. */
export function defaultPlaceholder(kind: string, label: string): string {
  if (kind === "date") return "Select date";
  if (kind === "month") return "Select month";
  if (kind === "time") return "Select time";
  if (kind === "email") return "Enter email address";
  if (kind === "tel") return "Enter contact number";
  if (kind === "url") return "https://example.com";
  const text = phrase(label);
  if (!text) return "";
  if (kind === "number" || kind === "text") {
    if (PERCENT.test(label)) return "Enter percentage";
    if (DURATION.test(label)) return "Enter hours or days".replace(/hours or days/, /\bhours?\b/i.test(label) ? "hours" : /\bdays?\b/i.test(label) ? "days" : "duration");
    if (COUNT.test(label)) return "Enter quantity";
    if (MONEY.test(label)) return "Enter amount";
  }
  return `Enter ${text}`;
}

/** "Select…", "Choose saved template…" and the like all read as "Select ...", with the field named when the text does not. */
export function selectPlaceholder(raw: string, label: string) {
  const m = /^(?:select|choose)\s*(?:an?\s+|the\s+)?(.*?)\s*…?$/i.exec(raw.trim());
  if (!m) return raw;
  const rest = m[1].replace(/\.\.\.$/, "").trim();
  return `Select ${rest || phrase(label) || "option"}`;
}
