export type StatusTone = "green" | "yellow" | "red" | "gray";

// Order matters: "Inactive" before "Active", "Expiring" before "Expired".
const RULES: [RegExp, StatusTone][] = [
  [/inactive|archived|closed|withdrawn|draft|no expiry|not linked|not set|pending date|date pending/, "gray"],
  [/expiring|pending|late|review|renewal|requested|planning|returned|waitlist|scheduled|progress|ordered|quoted|probation|on.?leave|for |proposed|awaiting|check date|enrolled|interview|screening|offer|applied/, "yellow"],
  [/expired|reject|absent|cancel|overdue|critical|urgent|low stock|terminat|failed|needs improvement|below/, "red"],
  [/active|present|approved|confirmed|complete|within|valid|published|posted|collected|released|received|accredited|hired|paid|linked|acknowledged|filled|open|met|exceed|available|in stock/, "green"],
];

export function statusTone(status: string): StatusTone {
  const s = status.toLowerCase();
  return RULES.find(([re]) => re.test(s))?.[1] ?? "gray";
}

/** One status pill for the whole app. Tone is derived from the status text. */
export function StatusBadge({ status }: { status: string }) {
  if (!status || status === "—") return <>—</>;
  const label = status.replace(/[-_]/g, " ").replace(/^./, (c) => c.toUpperCase());
  return <span className="status-pill" data-tone={statusTone(status)}>{label}</span>;
}
