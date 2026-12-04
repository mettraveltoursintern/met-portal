/**
 * DEV FIXTURE — Job Descriptions.
 *
 * Synthetic placeholder data for the UI-only milestone (master brief
 * section 9, step 2). Status/version and publish/archive are proposed
 * additions from the design process, not approved HR specifications —
 * see master brief 6. Responsibilities and qualifications are shown
 * as plain lists, not checkboxes: the brief explicitly warns against
 * "checkboxes implying that static job requirements are tasks."
 */

export type JobDescriptionStatus = "published" | "draft" | "archived";

export interface JobDescription {
  id: string;
  title: string;
  department: string;
  employmentType: "Regular" | "Probationary" | "Contractual";
  status: JobDescriptionStatus;
  version: string;
  lastUpdated: string;
  summary: string;
  responsibilities: string[];
  qualifications: string[];
  documentLabel: string;
}

export const jobDescriptions: JobDescription[] = [
  {
    id: "travel-consultant",
    title: "Travel Consultant",
    department: "Corporate",
    employmentType: "Regular",
    status: "published",
    version: "v2.0",
    lastUpdated: "2026-11-28",
    summary:
      "Handle client inquiries, recommend travel options, process bookings, and ensure a smooth end-to-end travel experience for corporate and leisure clients.",
    responsibilities: [
      "Respond to client inquiries and provide travel recommendations",
      "Prepare and confirm travel bookings (flights, hotels, tours, etc.)",
      "Coordinate with suppliers and ensure booking accuracy",
      "Provide pre-trip and post-trip assistance to clients",
      "Maintain accurate records in the booking system",
    ],
    qualifications: [
      "Bachelor's degree in Tourism, Hospitality, or a related field",
      "At least 1 year of experience in travel, sales, or customer service (preferred)",
      "Strong communication and customer service skills",
      "Familiarity with GDS or travel booking tools (e.g. Amadeus, Sabre) is an advantage",
    ],
    documentLabel: "JD_Travel_Consultant_v2.0.pdf",
  },
  {
    id: "sourcing-specialist",
    title: "Sourcing Specialist",
    department: "Sourcing & Events",
    employmentType: "Regular",
    status: "published",
    version: "v1.4",
    lastUpdated: "2026-11-26",
    summary: "Source and manage travel suppliers and partners for competitive, reliable rates.",
    responsibilities: [
      "Identify and evaluate prospective suppliers and vendors",
      "Negotiate contracted rates within the approved margin policy",
      "Monitor supplier performance and accreditation status",
      "Maintain supplier and rate records",
    ],
    qualifications: [
      "Bachelor's degree in Business, Tourism, or related field",
      "Experience in procurement or vendor management",
      "Strong negotiation skills",
    ],
    documentLabel: "JD_Sourcing_Specialist_v1.4.pdf",
  },
  {
    id: "event-coordinator",
    title: "Event Coordinator",
    department: "Sourcing & Events",
    employmentType: "Regular",
    status: "published",
    version: "v1.2",
    lastUpdated: "2026-11-25",
    summary: "Plan and execute trade shows and exhibitions on behalf of MET Travel & Tours.",
    responsibilities: [
      "Coordinate logistics for exhibitions and trade shows",
      "Track exhibition budgets and committed spend",
      "Liaise with venue organizers and booth suppliers",
    ],
    qualifications: [
      "Bachelor's degree in Events Management, Marketing, or related field",
      "Experience coordinating corporate events preferred",
    ],
    documentLabel: "JD_Event_Coordinator_v1.2.pdf",
  },
  {
    id: "marketing-associate",
    title: "Marketing Associate",
    department: "Services & Brand",
    employmentType: "Contractual",
    status: "published",
    version: "v1.0",
    lastUpdated: "2026-11-24",
    summary: "Support marketing campaigns and promotional activities for MET's services.",
    responsibilities: [
      "Assist in planning and executing marketing campaigns",
      "Maintain brand consistency across materials",
      "Support social media content creation",
    ],
    qualifications: [
      "Bachelor's degree in Marketing, Communications, or related field",
      "Basic graphic design or content creation skills",
    ],
    documentLabel: "JD_Marketing_Associate_v1.0.pdf",
  },
  {
    id: "customer-service-rep",
    title: "Customer Service Representative",
    department: "Corporate",
    employmentType: "Regular",
    status: "draft",
    version: "v0.3",
    lastUpdated: "2026-11-22",
    summary: "Provide customer support and resolve client concerns across service channels.",
    responsibilities: [
      "Respond to customer inquiries across phone, email, and chat",
      "Escalate unresolved concerns to the appropriate department",
      "Log customer interactions accurately",
    ],
    qualifications: [
      "At least 1 year of experience in a customer service role",
      "Strong written and verbal communication skills",
    ],
    documentLabel: "JD_Customer_Service_Rep_v0.3_DRAFT.pdf",
  },
  {
    id: "hr-assistant",
    title: "HR Assistant",
    department: "HR & Admin",
    employmentType: "Regular",
    status: "published",
    version: "v1.1",
    lastUpdated: "2026-10-18",
    summary: "Support day-to-day HR operations including records, recruitment, and onboarding.",
    responsibilities: [
      "Maintain employee records and documentation",
      "Assist in recruitment coordination and onboarding",
      "Support leave and attendance processing",
    ],
    qualifications: [
      "Bachelor's degree in Human Resources, Psychology, or related field",
      "Strong organizational and confidentiality skills",
    ],
    documentLabel: "JD_HR_Assistant_v1.1.pdf",
  },
  {
    id: "finance-officer",
    title: "Finance Officer",
    department: "Finance",
    employmentType: "Regular",
    status: "published",
    version: "v1.3",
    lastUpdated: "2026-09-30",
    summary: "Process financial transactions and support accurate financial reporting.",
    responsibilities: [
      "Process and record expense and sales transactions",
      "Reconcile accounts and support month-end closing",
      "Assist in budget monitoring",
    ],
    qualifications: [
      "Bachelor's degree in Accountancy or Finance",
      "Experience with accounting software preferred",
    ],
    documentLabel: "JD_Finance_Officer_v1.3.pdf",
  },
  {
    id: "procurement-officer",
    title: "Procurement Officer",
    department: "Sourcing & Events",
    employmentType: "Regular",
    status: "archived",
    version: "v1.0",
    lastUpdated: "2025-06-01",
    summary: "Superseded by the Sourcing Specialist role — retained for historical reference.",
    responsibilities: [
      "Process purchase requests and supplier orders",
      "Maintain procurement documentation",
    ],
    qualifications: ["Bachelor's degree in Business Administration or related field"],
    documentLabel: "JD_Procurement_Officer_v1.0_ARCHIVED.pdf",
  },
];
