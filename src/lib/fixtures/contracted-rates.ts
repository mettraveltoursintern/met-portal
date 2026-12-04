/**
 * DEV FIXTURE — Contracted Rates.
 *
 * Synthetic placeholder data for the UI-only milestone (master brief
 * section 9, step 2). Net and selling rates are kept as distinct
 * fields on purpose — master brief 6: "Preserve net and selling rate
 * distinctions; support multiple currencies and validity dates." —
 * and currencies vary (PHP, USD, SGD) rather than assuming one. No
 * real MET-contracted rates are represented here.
 */

export type RateStatus = "active" | "expiring" | "for-renewal";

export interface ContractedRate {
  id: string;
  partner: string;
  category: string;
  rateType: string;
  contractStart: string;
  contractEnd: string;
  netRate: number;
  sellingRate: number;
  currency: string;
  unit: string;
  inclusions: string;
  sourceDocument: string;
  status: RateStatus;
}

export const contractedRates: ContractedRate[] = [
  {
    id: "marriott-clark",
    partner: "Marriott Hotel Clark",
    category: "Hotels & Resorts",
    rateType: "Corporate Rate",
    contractStart: "2026-01-01",
    contractEnd: "2026-12-31",
    netRate: 5500,
    sellingRate: 6875,
    currency: "PHP",
    unit: "per night",
    inclusions: "Premium Room / Executive Club",
    sourceDocument: "Rate Agreement – MET x Marriott.pdf",
    status: "active",
  },
  {
    id: "avis-philippines",
    partner: "Avis Philippines",
    category: "Transport",
    rateType: "Corporate Rate",
    contractStart: "2026-03-01",
    contractEnd: "2027-02-28",
    netRate: 1800,
    sellingRate: 2200,
    currency: "PHP",
    unit: "per day",
    inclusions: "Sedan with Insurance",
    sourceDocument: "Commercial Rates Annex.pdf",
    status: "active",
  },
  {
    id: "wtc-manila",
    partner: "World Trade Center Manila",
    category: "Events & Venues",
    rateType: "Venue Rate",
    contractStart: "2026-02-01",
    contractEnd: "2027-01-31",
    netRate: 150000,
    sellingRate: 172500,
    currency: "PHP",
    unit: "per event",
    inclusions: "Event Space & Halls",
    sourceDocument: "Venue Rate Sheet – WTC Manila.pdf",
    status: "active",
  },
  {
    id: "century-park",
    partner: "Century Park Hotel",
    category: "Hotels & Resorts",
    rateType: "Corporate Rate",
    contractStart: "2026-01-01",
    contractEnd: "2026-12-31",
    netRate: 4900,
    sellingRate: 5978,
    currency: "PHP",
    unit: "per night",
    inclusions: "Deluxe Room / Breakfast",
    sourceDocument: "Rate Agreement – MET x Century Park.pdf",
    status: "expiring",
  },
  {
    id: "dubai-fez-package",
    partner: "Dubai Fez Package Tariff (USD)",
    category: "Other Services",
    rateType: "Land Package",
    contractStart: "2026-02-01",
    contractEnd: "2027-01-31",
    netRate: 475,
    sellingRate: 540,
    currency: "USD",
    unit: "per pax",
    inclusions: "Landmark Premier / Versailles / Best Western/Fez",
    sourceDocument: "International Tariff Sheet 2026–2027.pdf",
    status: "active",
  },
  {
    id: "south-korea-package",
    partner: "South Korea FIT & Halfyu Packages",
    category: "Other Services",
    rateType: "International Net",
    contractStart: "2026-02-01",
    contractEnd: "2027-01-31",
    netRate: 395,
    sellingRate: 530,
    currency: "USD",
    unit: "per pax",
    inclusions: "7D6N / 4D3N Halfyu Package Series",
    sourceDocument: "International Tariff Sheet 2026–2027.pdf",
    status: "for-renewal",
  },
  {
    id: "singapore-hotel-tariff",
    partner: "Singapore Hotel Rate Tariff",
    category: "Hotels & Resorts",
    rateType: "B2B Contracted Net",
    contractStart: "2026-03-01",
    contractEnd: "2027-02-28",
    netRate: 120,
    sellingRate: 160,
    currency: "SGD",
    unit: "per night",
    inclusions: "City Centre, Sentosa & Marina Bay Properties",
    sourceDocument: "International Tariff Sheet 2026–2027.pdf",
    status: "active",
  },
];
