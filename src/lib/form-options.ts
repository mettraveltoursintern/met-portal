// Shared predefined choices for forms. Keeping them in one place means every
// form offers the same options with the same labels.
export type Option = { value: string; label: string };

export const CURRENCY_LABELS: Record<string, string> = {
  PHP: "₱ PHP — Philippine Peso",
  USD: "$ USD — US Dollar",
  EUR: "€ EUR — Euro",
  GBP: "£ GBP — British Pound",
  SGD: "S$ SGD — Singapore Dollar",
  JPY: "¥ JPY — Japanese Yen",
  AUD: "A$ AUD — Australian Dollar",
  CAD: "C$ CAD — Canadian Dollar",
};

export const currencyLabel = (code: string) => CURRENCY_LABELS[code] || code;

/** Currencies used for contracted rates and supplier bookings. */
export const CURRENCY_OPTIONS: Option[] = ["PHP", "USD"].map((value) => ({ value, label: CURRENCY_LABELS[value] }));

export const RATE_CATEGORIES = ["Hotels & Resorts", "Tours & Activities", "Transport & Transfers", "Flights & Ticketing", "Visa & Immigration", "Insurance", "Meals & Venues", "Other"];
export const HOTEL_TIERS = ["Budget", "3-star / Standard", "4-star / Deluxe", "5-star / Luxury", "Villa / Resort"];
export const RATE_TYPES = ["Contracted B2B", "Seasonal rate", "Promo rate", "Rack rate", "Group rate"];
export const RATE_UNITS = ["Per room-night", "Per pax", "Per trip", "Per vehicle", "Per day", "Per package"];

export const DOCUMENT_CATEGORIES = ["Accreditation", "Permit", "Registration", "License", "Membership", "Certificate", "Other"];
export const ACCOUNT_INDUSTRIES = ["Aviation", "Education", "Government", "International", "Corporate", "Hospitality", "Logistics", "Other"];
export const PH_REGIONS = ["NCR — National Capital Region", "CAR — Cordillera Administrative Region", "Region I — Ilocos", "Region II — Cagayan Valley", "Region III — Central Luzon", "Region IV-A — CALABARZON", "MIMAROPA", "Region V — Bicol", "Region VI — Western Visayas", "Region VII — Central Visayas", "Region VIII — Eastern Visayas", "Region IX — Zamboanga Peninsula", "Region X — Northern Mindanao", "Region XI — Davao", "Region XII — SOCCSKSARGEN", "Region XIII — Caraga", "BARMM"];
export const TRAINING_FORMATS = ["In-person", "Online", "Hybrid", "Self-paced"];
export const TRAINING_CADENCES = ["One-time", "Weekly", "Monthly", "Quarterly", "Semi-annual", "Annual", "As needed"];
export const ASSET_CATEGORIES = ["Laptop / computer", "Mobile phone", "Office equipment", "Furniture", "Office supplies", "Software license", "Uniform / ID", "Other"];
export const EXHIBITION_SCOPES = ["Domestic", "International"];
export const SUPPLIER_TERRITORIES = ["Luzon, Philippines", "Visayas, Philippines", "Mindanao, Philippines", "Nationwide, Philippines", "Asia-Pacific", "Worldwide"];
export const PAYMENT_MODES = ["Cash", "GCash", "Bank transfer", "Check", "Credit card", "Other"];
export const DOCUMENT_TYPES = ["Certificate", "SOP", "Policy", "Contract", "Training", "Tariff", "Report", "Brand asset", "Other"];
