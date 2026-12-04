"use client";

import { Fragment, useMemo, useState } from "react";
import {
  Percent,
  Target,
  ShoppingCart,
  Workflow,
  TriangleAlert,
  Search,
  ChevronDown,
  FileText,
  ExternalLink,
} from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { MetricCard } from "@/components/data/MetricCard";
import { Badge } from "@/components/ui/Badge";
import {
  marginPolicy,
  supplierBookings,
  procurementResources,
  type BookingStatus,
} from "@/lib/fixtures/procurement";
import styles from "./page.module.css";

const statusLabel: Record<BookingStatus, string> = {
  confirmed: "Confirmed",
  requested: "Requested",
  pending: "Pending",
  completed: "Completed",
  cancelled: "Cancelled",
};

const statusTone: Record<BookingStatus, "success" | "info" | "attention" | "neutral"> = {
  confirmed: "success",
  requested: "info",
  pending: "attention",
  completed: "neutral",
  cancelled: "attention",
};

function formatCurrency(amount: number, currency: string) {
  return `${currency === "PHP" ? "₱" : currency} ${amount.toLocaleString("en-PH")}`;
}

export default function ProcurementPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | BookingStatus>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const totals = useMemo(() => {
    const active = supplierBookings.filter(
      (b) => b.status !== "completed" && b.status !== "cancelled",
    );
    return {
      activeCount: active.length,
      activeCommitted: active.reduce((sum, b) => sum + b.agreedCost, 0),
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return supplierBookings
      .filter((b) => status === "all" || b.status === status)
      .filter(
        (b) =>
          q === "" ||
          b.reference.toLowerCase().includes(q) ||
          b.supplierName.toLowerCase().includes(q),
      );
  }, [query, status]);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Procurement</h1>
          <p className={styles.description}>
            Supplier bookings, reservations, pricing policy, and procurement SOP resources.
          </p>
        </div>
        <button type="button" className={styles.primaryBtn} title="Not implemented yet">
          + Add Booking
        </button>
      </div>

      <div className={styles.banner}>
        <TriangleAlert size={16} aria-hidden="true" />
        The margin floor and target below are shown as reference values from the original
        procurement tool and have not been confirmed as enforced MET policy — do not treat them
        as binding until validated.
      </div>

      <div className={styles.metrics}>
        <MetricCard icon={Percent} value={`${marginPolicy.floorPercent}%`} label="Minimum Margin Floor" />
        <MetricCard icon={Target} value={`≥ ${marginPolicy.targetPercent}%`} label="Target Margin" />
        <MetricCard
          icon={ShoppingCart}
          value={totals.activeCount}
          label={`Active Orders — ${formatCurrency(totals.activeCommitted, "PHP")} Committed`}
          tone="success"
        />
        <MetricCard icon={Workflow} value="3 Phases" label="Acquisition · Booking · Closeout" />
      </div>

      <div className={styles.resources}>
        {procurementResources.map((r) => (
          <div key={r.id} className={styles.resourceCard}>
            <FileText size={18} aria-hidden="true" className={styles.resourceIcon} />
            <div className={styles.resourceBody}>
              <p className={styles.resourceTitle}>{r.title}</p>
              <p className={styles.resourceDescription}>{r.description}</p>
            </div>
            <button type="button" className={styles.resourceLink} title="Not implemented yet">
              {r.actionLabel}
              <ExternalLink size={13} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Active Supplier Bookings</h2>
          <div className={styles.toolbar}>
            <div className={styles.search}>
              <Search size={15} aria-hidden="true" />
              <input
                type="text"
                placeholder="Search bookings…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              className={styles.select}
              value={status}
              onChange={(e) => setStatus(e.target.value as typeof status)}
            >
              <option value="all">All Statuses</option>
              {Object.entries(statusLabel).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Request Date</th>
                <th>Pax</th>
                <th>Supplier</th>
                <th>Category</th>
                <th>Agreed Cost</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((booking) => {
                const isExpanded = expandedId === booking.id;
                return (
                  <Fragment key={booking.id}>
                    <tr
                      className={styles.row}
                      onClick={() => setExpandedId(isExpanded ? null : booking.id)}
                    >
                      <td className={styles.strong}>{booking.reference}</td>
                      <td className={styles.muted}>
                        {new Date(booking.requestDate).toLocaleDateString("en-PH", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td className={styles.muted}>{booking.guestCount}</td>
                      <td className={styles.muted}>{booking.supplierName}</td>
                      <td>
                        <Badge>{booking.category}</Badge>
                      </td>
                      <td className={styles.strong}>
                        {formatCurrency(booking.agreedCost, booking.currency)}
                      </td>
                      <td>
                        <Badge tone={statusTone[booking.status]}>
                          {statusLabel[booking.status]}
                        </Badge>
                      </td>
                      <td>
                        <ChevronDown
                          size={16}
                          className={`${styles.chevron} ${isExpanded ? styles.chevronOpen : ""}`}
                          aria-hidden="true"
                        />
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr className={styles.detailRow}>
                        <td colSpan={8}>
                          <div className={styles.detail}>
                            <span>
                              <strong>Service dates:</strong> {booking.serviceDates}
                            </span>
                            <span>
                              <strong>Inclusions:</strong> {booking.inclusions}
                            </span>
                            <span>
                              <strong>Contact:</strong> {booking.supplierContact}
                            </span>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <p className={styles.empty}>No bookings match your filters.</p>
          )}
        </div>
      </div>
    </div>
  );
}
