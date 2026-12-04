/**
 * DEV FIXTURE — Accreditations & Permits.
 *
 * Synthetic placeholder data for the UI-only milestone (master brief
 * section 9, step 2). The document types (DOT, BIR, SEC, TPB, IATA,
 * DTI) reflect the kinds of accreditations shown in the original MET
 * mockup (a2) and the generated UI reference, but every reference
 * number, date, and status here is illustrative only — never verified
 * MET records. Replace with real data once a backend and MET-approved
 * source documents exist.
 *
 * In a real implementation, `status` should be computed server-side
 * from `validUntil` against the current date, not stored as a static
 * field — it's static here only because this is fixture data.
 */

export type AccreditationStatus = "active" | "expiring" | "expired";

export interface AccreditationDocument {
  id: string;
  title: string;
  issuingBody: string;
  referenceNumber: string;
  category: string;
  status: AccreditationStatus;
  validUntil: string;
}

export const accreditationDocuments: AccreditationDocument[] = [
  {
    id: "ato-2025",
    title: "Authority to Operate",
    issuingBody: "Department of Tourism (DOT)",
    referenceNumber: "DOT-R03-TTA-02808-2025",
    category: "Permit",
    status: "active",
    validUntil: "2026-11-30",
  },
  {
    id: "bir-2303",
    title: "BIR 2303",
    issuingBody: "Bureau of Internal Revenue",
    referenceNumber: "2303-0000000000",
    category: "Registration",
    status: "active",
    validUntil: "2026-12-31",
  },
  {
    id: "sec-registered",
    title: "SEC Registered",
    issuingBody: "Securities and Exchange Commission",
    referenceNumber: "CS2025-0001234",
    category: "Registration",
    status: "expiring",
    validUntil: "2026-02-28",
  },
  {
    id: "dot-accreditation",
    title: "DOT Certificate of Accreditation",
    issuingBody: "Department of Tourism",
    referenceNumber: "DOT-ACR-2025-01456",
    category: "Accreditation",
    status: "active",
    validUntil: "2026-10-15",
  },
  {
    id: "tpb-membership",
    title: "TPB Certificate of Membership",
    issuingBody: "Tourism Promotions Board",
    referenceNumber: "TPB-MEM-2025-00891",
    category: "Membership",
    status: "expiring",
    validUntil: "2026-01-15",
  },
  {
    id: "iata-accreditation",
    title: "IATA Certificate of Accreditation",
    issuingBody: "International Air Transport Association",
    referenceNumber: "IATA-PH-2025-00321",
    category: "Accreditation",
    status: "active",
    validUntil: "2026-12-31",
  },
  {
    id: "dti-registration",
    title: "DTI Business Name Registration",
    issuingBody: "Department of Trade and Industry",
    referenceNumber: "DTI-BN-2021-00456",
    category: "Registration",
    status: "expired",
    validUntil: "2025-12-31",
  },
];
