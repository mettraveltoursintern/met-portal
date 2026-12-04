/**
 * DEV FIXTURE — Procurement.
 *
 * Synthetic placeholder data for the UI-only milestone (master brief
 * section 9, step 2). Per the brief, the generated UI reference for
 * this route (a purchase-requisition table) does not represent this
 * page — the original mockup (a6, "Supplier procurement and margin
 * governance") governs booking/margin functionality instead, and this
 * fixture follows that original's field shape.
 *
 * The 12% margin floor / 14% target margin shown in the original
 * mockup are explicitly flagged in the brief as needing MET
 * validation before being hardcoded or enforced — they are displayed
 * here as unconfirmed reference values, not as an enforced rule.
 */

export const marginPolicy = {
  floorPercent: 12.0,
  targetPercent: 14.0,
  confirmed: false,
};

export type BookingStatus = "confirmed" | "requested" | "pending" | "completed" | "cancelled";

export interface SupplierBooking {
  id: string;
  reference: string;
  requestDate: string;
  guestCount: number;
  supplierName: string;
  supplierContact: string;
  serviceDates: string;
  category: string;
  inclusions: string;
  agreedCost: number;
  currency: string;
  status: BookingStatus;
}

export const supplierBookings: SupplierBooking[] = [
  {
    id: "htl-001",
    reference: "HTL-001",
    requestDate: "2026-11-15",
    guestCount: 2,
    supplierName: "Jasmco Royal Hotel",
    supplierContact: "reservations@example-jasmco.ph",
    serviceDates: "Nov 1–7, 2026",
    category: "Hotel",
    inclusions: "Standard Room / Round-trip Airport Transfer",
    agreedCost: 1320,
    currency: "PHP",
    status: "confirmed",
  },
  {
    id: "htl-002",
    reference: "HTL-002",
    requestDate: "2026-11-20",
    guestCount: 2,
    supplierName: "Discover Boracay Hotel and Spa",
    supplierContact: "sales@example-discoverboracay.ph",
    serviceDates: "Dec 20–23, 2026",
    category: "Hotel",
    inclusions: "Standard Room / Breakfast Included",
    agreedCost: 2400,
    currency: "PHP",
    status: "requested",
  },
  {
    id: "htl-003",
    reference: "HTL-003",
    requestDate: "2026-11-27",
    guestCount: 2,
    supplierName: "Trippy Travel and Tours",
    supplierContact: "bookings@example-trippytravel.ph",
    serviceDates: "Nov 5, 2026",
    category: "Tour",
    inclusions: "Henday Island Hopping / Licensed Guide & Lunch",
    agreedCost: 1500,
    currency: "PHP",
    status: "requested",
  },
  {
    id: "htl-004",
    reference: "HTL-004",
    requestDate: "2026-11-28",
    guestCount: 2,
    supplierName: "Trippy Travel and Tours",
    supplierContact: "bookings@example-trippytravel.ph",
    serviceDates: "Nov 6, 2026",
    category: "Tour",
    inclusions: "Puerto Princesa Guided Tour / Transfers",
    agreedCost: 2000,
    currency: "PHP",
    status: "requested",
  },
  {
    id: "htl-005",
    reference: "HTL-005",
    requestDate: "2026-10-30",
    guestCount: 4,
    supplierName: "Jasmco Royal Hotel",
    supplierContact: "reservations@example-jasmco.ph",
    serviceDates: "Oct 10–14, 2026",
    category: "Hotel",
    inclusions: "Deluxe Room / Breakfast Included",
    agreedCost: 4800,
    currency: "PHP",
    status: "completed",
  },
];

export interface ProcurementResource {
  id: string;
  title: string;
  description: string;
  actionLabel: string;
}

export const procurementResources: ProcurementResource[] = [
  {
    id: "vendor-manual",
    title: "Vendor Procurement & Strategic Sourcing Manual",
    description:
      "Vendor accreditation, risk & security, SLA governance, and financial controls.",
    actionLabel: "Open Procurement Manual",
  },
  {
    id: "pricing-model",
    title: "Package Cost & Pricing Computation Model",
    description: "Standardized package costing workbook enforcing the margin policy.",
    actionLabel: "Open Pricing Model Sheet",
  },
  {
    id: "booking-sop",
    title: "3-Phase Client Acquisition, Booking & Closeout SOP",
    description:
      "End-to-end workflow from client inquiry and supplier reservation to billing settlement.",
    actionLabel: "Open 3-Phase SOP",
  },
];
