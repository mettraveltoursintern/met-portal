/**
 * DEV FIXTURE — Vendors & Suppliers.
 *
 * Synthetic placeholder data for the UI-only milestone (master brief
 * section 9, step 2). Real supplier names, contacts, commission terms,
 * and contract dates are not represented here — replace with MET's
 * actual accredited supplier directory once available.
 *
 * `commission` is intentionally not always a percentage — the brief
 * is explicit: "Do not assume all commission terms are percentages."
 * Net-rate and fixed-fee agreements are excluded from the average
 * commission metric (master brief 7.2: "Average eligible percentage
 * terms only; exclude fixed/net-rate agreements").
 */

export type VendorStatus = "active" | "for-evaluation" | "inactive";

export type VendorCommission =
  | { type: "percent"; value: number }
  | { type: "other"; label: string };

export interface Vendor {
  id: string;
  acctNumber: string;
  name: string;
  category: string;
  contactPerson: string;
  contactEmail: string;
  coverageTerritory: string;
  commission: VendorCommission;
  contractExpiry: string;
  rating: number | null;
  status: VendorStatus;
}

export const vendorCategories = [
  "Hotels & Resorts",
  "Airlines",
  "Transport & Transfers",
  "Events & Exhibits",
  "Supplies & Materials",
  "Other Services",
] as const;

export const vendors: Vendor[] = [
  {
    id: "marriott-clark",
    acctNumber: "SUP-001",
    name: "Marriott Hotel Clark",
    category: "Hotels & Resorts",
    contactPerson: "A. Reyes",
    contactEmail: "sales@example-marriottclark.ph",
    coverageTerritory: "Domestic & Asia-Pacific",
    commission: { type: "percent", value: 7.5 },
    contractExpiry: "2026-12-31",
    rating: 4.9,
    status: "active",
  },
  {
    id: "philippine-airlines",
    acctNumber: "SUP-002",
    name: "Philippine Airlines",
    category: "Airlines",
    contactPerson: "M. Tan",
    contactEmail: "corporate@example-pal.ph",
    coverageTerritory: "Global",
    commission: { type: "other", label: "BSP Net Fare" },
    contractExpiry: "2026-09-30",
    rating: 4.8,
    status: "active",
  },
  {
    id: "avis-philippines",
    acctNumber: "SUP-003",
    name: "Avis Philippines",
    category: "Transport & Transfers",
    contactPerson: "C. Mendoza",
    contactEmail: "corporate@example-avis.ph",
    coverageTerritory: "Domestic & Southeast Asia",
    commission: { type: "percent", value: 8.3 },
    contractExpiry: "2027-01-31",
    rating: 4.7,
    status: "active",
  },
  {
    id: "wtc-manila",
    acctNumber: "SUP-004",
    name: "World Trade Center Manila",
    category: "Events & Exhibits",
    contactPerson: "D. Alonzo",
    contactEmail: "events@example-wtcmanila.ph",
    coverageTerritory: "Metro Manila",
    commission: { type: "other", label: "Venue Rate — Non-Commissionable" },
    contractExpiry: "2026-02-28",
    rating: 4.8,
    status: "for-evaluation",
  },
  {
    id: "canon-philippines",
    acctNumber: "SUP-005",
    name: "Canon Philippines",
    category: "Supplies & Materials",
    contactPerson: "L. Bautista",
    contactEmail: "business@example-canon.ph",
    coverageTerritory: "Domestic",
    commission: { type: "percent", value: 5.0 },
    contractExpiry: "2026-06-30",
    rating: 4.6,
    status: "active",
  },
  {
    id: "waterfront-cebu",
    acctNumber: "SUP-006",
    name: "Waterfront Hotels & Casinos",
    category: "Hotels & Resorts",
    contactPerson: "C. Pacana",
    contactEmail: "sales@example-waterfront.ph",
    coverageTerritory: "Cebu, Mactan & Davao",
    commission: { type: "percent", value: 10.0 },
    contractExpiry: "2027-03-31",
    rating: null,
    status: "active",
  },
  {
    id: "asian-taxi-thailand",
    acctNumber: "SUP-007",
    name: "Asian Taxis Thailand",
    category: "Transport & Transfers",
    contactPerson: "S. Kittisak",
    contactEmail: "ops@example-asiantaxis.th",
    coverageTerritory: "Indochina & Thailand",
    commission: { type: "other", label: "Net Rate Contracted" },
    contractExpiry: "2026-01-15",
    rating: 4.5,
    status: "inactive",
  },
  {
    id: "worldwide-couriers",
    acctNumber: "SUP-008",
    name: "Worldwide Courier Services",
    category: "Other Services",
    contactPerson: "R. Villanueva",
    contactEmail: "accounts@example-worldwidecourier.ph",
    coverageTerritory: "Domestic",
    commission: { type: "percent", value: 9.0 },
    contractExpiry: "2026-11-30",
    rating: 4.3,
    status: "active",
  },
  // --- Temporary long-content rows for sticky-header / no-scroll QA — remove once verified ---
  {
    id: "grandiose-hospitality-qa",
    acctNumber: "SUP-009",
    name: "Grandiose International Hospitality Group and Convention Center Management Corporation",
    category: "Hotels & Resorts",
    contactPerson: "Maria Theresa Guadalupe Santos-Villanueva",
    contactEmail: "reservations.corporate.accounts@example-grandiosehospitalityinternational.ph",
    coverageTerritory:
      "Nationwide domestic coverage including Luzon, Visayas, and Mindanao, with select partner properties across Southeast Asia and the broader Asia-Pacific region",
    commission: {
      type: "other",
      label:
        "Fixed Net Rate Contracted Under Special Corporate Partnership Agreement (Non-Commissionable, Subject to Annual Review)",
    },
    contractExpiry: "2027-06-30",
    rating: 4.4,
    status: "active",
  },
  {
    id: "transcontinental-logistics-qa",
    acctNumber: "SUP-010",
    name: "Transcontinental Logistics and Ground Transportation Solutions Incorporated",
    category: "Transport & Transfers",
    contactPerson: "Jean Paul Christopher Dela Peña-Montenegro",
    contactEmail: "fleet.operations.dispatch.coordination@example-transcontinentallogistics.ph",
    coverageTerritory:
      "Metro Manila, Central Luzon, CALABARZON, and long-haul provincial routes throughout the Philippine archipelago",
    commission: { type: "percent", value: 6.25 },
    contractExpiry: "2026-08-15",
    rating: 4.1,
    status: "for-evaluation",
  },
  {
    id: "pinnacle-events-qa",
    acctNumber: "SUP-011",
    name: "Pinnacle Events, Exhibits, and Conference Production Services",
    category: "Events & Exhibits",
    contactPerson: "K. Ramos",
    contactEmail: "events@example-pinnacleproduction.ph",
    coverageTerritory: "Metro Manila",
    commission: { type: "percent", value: 12.0 },
    contractExpiry: "2026-04-30",
    rating: null,
    status: "active",
  },
  {
    id: "evergreen-office-supplies-qa",
    acctNumber: "SUP-012",
    name: "Evergreen Office and Travel Documentation Supplies Trading Company",
    category: "Supplies & Materials",
    contactPerson: "N. Dizon",
    contactEmail: "orders@example-evergreensupplies.ph",
    coverageTerritory: "Domestic",
    commission: { type: "other", label: "Volume-Based Net Pricing, Reviewed Quarterly" },
    contractExpiry: "2026-10-31",
    rating: 4.2,
    status: "active",
  },
];
