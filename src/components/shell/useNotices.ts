"use client";
import { useSyncExternalStore } from "react";
import { BadgeCheck, CalendarDays, FileSignature, Package, ShoppingCart, Tag, ClipboardList, type LucideIcon } from "lucide-react";
import { useDemoRecords } from "@/lib/demo/records";
import { usePermits, manilaDate } from "@/lib/demo/corporate";
import { useRequests, useAssets, legacyLeave } from "@/lib/demo/hr";
import { useRates, useVendors, useBookings } from "@/lib/demo/sourcing";
import { useOrders, receivedQty } from "@/lib/demo/workflows";

const noSubscribe = () => () => {};
const daysLeft = (date: string, today: string) => (Date.parse(date + "T00:00:00Z") - Date.parse(today + "T00:00:00Z")) / 86400000;

type Tone = "red" | "yellow" | "pink" | "teal";
export interface Notice { id: string; record: string; icon: LucideIcon; tone: Tone; title: string; text: string; when: string; date: string; days: number; href: string }

const noRead: { id: string }[] = [];
const plural = (n: number) => `${n} day${n === 1 ? "" : "s"}`;
const ago = (d: number) => (d === 0 ? "today" : d < 0 ? `${plural(-d)} ago` : `in ${plural(d)}`);
export const formatDate = (iso: string) => (iso ? new Date(iso + "T00:00:00Z").toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : "");

/** One source for the bell dropdown and the notifications page, so both always agree. */
export function useNotices() {
  // Today's date is read in the browser only, so server and client markup match.
  const today = useSyncExternalStore(noSubscribe, manilaDate, () => "");
  const [permits] = usePermits();
  const [requests] = useRequests();
  const [rates] = useRates();
  const [vendors] = useVendors();
  const [bookings] = useBookings();
  const [assets] = useAssets();
  const [orders] = useOrders();
  const [read, saveRead] = useDemoRecords<{ id: string }>("met-demo-read-notifications-v1", noRead);

  const notices: Notice[] = [];
  if (today) {
    // Ends within 30 days, or already ended.
    const ending = (id: string, record: string, date: string, icon: LucideIcon, title: [string, string], text: string, href: string) => {
      if (!date) return;
      const days = daysLeft(date, today);
      if (!Number.isFinite(days) || days > 30) return;
      const expired = days < 0;
      notices.push({ id, record, icon, tone: expired ? "red" : "yellow", title: expired ? title[0] : title[1], text, when: `${expired ? "Expired" : "Expires"} ${ago(days)}`, date, days, href });
    };
    permits.forEach((p) => ending("permit-" + p.id, p.id, p.expiry, BadgeCheck, ["Permit expired", "Permit expiring soon"], `${p.title} needs renewal.`, "/corporate/accreditations"));
    rates.filter((r) => r.status !== "Inactive").forEach((r) => ending("rate-" + r.id, r.id, r.end, Tag, ["Contracted rate ended", "Contracted rate ending"], `Review the rate with ${r.partner}.`, "/sourcing/rates"));
    vendors.filter((v) => v.status !== "Inactive").forEach((v) => ending("vendor-" + v.id, v.id, v.expiry, FileSignature, ["Supplier contract expired", "Supplier contract expiring"], `${v.name}'s contract needs attention.`, "/sourcing/vendors"));

    const leave = (id: string, who: string, kind: string, start: string, end: string, href: string) => {
      const days = daysLeft(start, today);
      notices.push({ id: "leave-" + id, record: id, date: start, icon: CalendarDays, tone: "pink", title: "Leave request", text: `${who} requested ${kind.toLowerCase()} leave, ${start}${end && end !== start ? " to " + end : ""}.`, when: `${days < 0 ? "Started" : "Starts"} ${ago(days)}`, days, href });
    };
    requests.filter((r) => r.status === "Pending" && r.type === "Leave request").forEach((r) => leave(r.id, r.filer, r.metadata?.leaveType || "", r.target, r.metadata?.end || "", "/forms"));
    legacyLeave.filter((l) => l.status === "pending").forEach((l) => leave(l.id, l.employee, l.type, l.startDate, l.endDate, "/hr/leave-petty-cash"));

    requests.filter((r) => r.status === "Pending" && r.type !== "Leave request").forEach((r) =>
      notices.push({ id: "request-" + r.id, record: r.id, date: r.target, icon: ClipboardList, tone: "pink", title: "Approval needed", text: `${r.filer} filed a ${r.type.toLowerCase()}.`, when: `Target ${ago(daysLeft(r.target, today))}`, days: daysLeft(r.target, today), href: "/forms" }));
    bookings.filter((b) => b.status === "Requested").forEach((b) =>
      notices.push({ id: "booking-" + b.id, record: b.id, date: b.date, icon: ShoppingCart, tone: "teal", title: "Booking awaiting confirmation", text: `${b.supplier} has not confirmed ${b.reference}.`, when: `Requested ${ago(daysLeft(b.date, today))}`, days: daysLeft(b.date, today), href: "/sourcing/procurement" }));
    assets.filter((a) => a.minStock).forEach((a) => {
      const left = Number(a.quantity) + receivedQty(orders, a.id);
      if (left <= Number(a.minStock)) notices.push({ id: "stock-" + a.id, record: a.id, date: today, icon: Package, tone: "red", title: "Low stock", text: `${a.name}: ${left} left.`, when: "Now", days: 0, href: "/hr/inventory" });
    });
    // Closest to today first.
    notices.sort((a, b) => Math.abs(a.days) - Math.abs(b.days));
  }

  const isRead = (id: string) => read.some((r) => r.id === id);
  const [hidden, saveHidden] = useDemoRecords<{ id: string }>("met-demo-archived-notifications-v1", noRead);
  const isArchived = (id: string) => hidden.some((r) => r.id === id);
  const active = notices.filter((n) => !isArchived(n.id));
  const archived = notices.filter((n) => isArchived(n.id));
  const unread = active.filter((n) => !isRead(n.id)).length;
  const markRead = (ids: string[]) => saveRead([...read, ...ids.filter((id) => !isRead(id)).map((id) => ({ id }))]);
  const archive = (id: string) => { if (!isArchived(id)) saveHidden([...hidden, { id }]); };
  const restore = (id: string) => saveHidden(hidden.filter((r) => r.id !== id));
  return { notices: active, archived, unread, isRead, markRead, isArchived, archive, restore };
}
