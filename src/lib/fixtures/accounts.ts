/**
 * DEV FIXTURE — Sister & Major Accounts.
 *
 * Synthetic placeholder data for the UI-only milestone (master brief
 * section 9, step 2). Unlike most other fixtures in this app, this one
 * uses entirely FICTIONAL organization and contact names rather than
 * echoing the real companies shown in the original mockup (SM, Ayala,
 * Clark International Airport, named universities, etc.) — the brief
 * is explicit that this module must have "no invented partner
 * affiliations or personal contacts," and depicting a business
 * relationship with real, identifiable companies in placeholder data
 * would do exactly that. Replace with MET's actual, verified partner
 * records once available.
 */

export type AccountCategory =
  | "Sister Company"
  | "Aviation"
  | "Education"
  | "Government"
  | "International";

export type AccountStatus = "active" | "inactive";

export interface Account {
  id: string;
  name: string;
  category: AccountCategory;
  relationship: string;
  description: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  status: AccountStatus;
}

export const accounts: Account[] = [
  {
    id: "php-travel-academy",
    name: "PHP Travel Academy",
    category: "Sister Company",
    relationship: "Training Partner",
    description: "Affiliated training center for travel and tourism skills development.",
    contactPerson: "J. Santos",
    contactPhone: "+63 917 000 1001",
    contactEmail: "info@example-phptravelacademy.ph",
    status: "active",
  },
  {
    id: "luzon-aerospace",
    name: "Luzon Aerospace Technics",
    category: "Sister Company",
    relationship: "Sister Company",
    description: "Aviation maintenance and ground-support affiliate under the same holding group.",
    contactPerson: "M. Reyes",
    contactPhone: "+63 917 000 1002",
    contactEmail: "info@example-luzonaerospace.ph",
    status: "active",
  },
  {
    id: "pacific-sky-logistics",
    name: "Pacific Sky Logistics",
    category: "Sister Company",
    relationship: "Cargo & Logistics Affiliate",
    description: "Freight-forwarding and cargo logistics affiliate for travel-related shipments.",
    contactPerson: "R. Cruz",
    contactPhone: "+63 917 000 1003",
    contactEmail: "info@example-pacificskylogistics.ph",
    status: "active",
  },
  {
    id: "freeport-air-charter",
    name: "Freeport Air Charter Services",
    category: "Aviation",
    relationship: "Charter Partner",
    description: "Regional charter flight provider for corporate and VIP travel bookings.",
    contactPerson: "A. Villanueva",
    contactPhone: "+63 917 000 1004",
    contactEmail: "partnerships@example-freeportair.ph",
    status: "active",
  },
  {
    id: "clark-valley-university",
    name: "Clark Valley State University",
    category: "Education",
    relationship: "Academic Partner",
    description: "Partner institution for educational tour programs and student exchange trips.",
    contactPerson: "L. Bautista",
    contactPhone: "+63 917 000 1005",
    contactEmail: "linkages@example-cvsu.edu.ph",
    status: "active",
  },
  {
    id: "angeles-polytechnic",
    name: "Angeles Polytechnic Institute",
    category: "Education",
    relationship: "Academic Partner",
    description: "Partner institution for corporate immersion and training-related travel.",
    contactPerson: "C. Dizon",
    contactPhone: "+63 917 000 1006",
    contactEmail: "partnerships@example-api.edu.ph",
    status: "inactive",
  },
  {
    id: "regional-tourism-office",
    name: "Regional Tourism Development Office",
    category: "Government",
    relationship: "Government Partner",
    description: "Regional government office coordinating accredited tourism service providers.",
    contactPerson: "P. Mendoza",
    contactPhone: "+63 917 000 1007",
    contactEmail: "coordination@example-rtdo.gov.ph",
    status: "active",
  },
  {
    id: "seoul-pacific-tours",
    name: "Seoul Pacific Tours Korea",
    category: "International",
    relationship: "Inbound Partner",
    description: "International inbound partner for Korea-sourced group tour arrangements.",
    contactPerson: "H. Jeon",
    contactPhone: "+82 10 0000 1008",
    contactEmail: "partners@example-seoulpacific.kr",
    status: "active",
  },
  {
    id: "asean-travel-alliance",
    name: "ASEAN Travel Alliance",
    category: "International",
    relationship: "Regional Alliance Member",
    description: "Regional alliance of Southeast Asian travel agencies for cross-border packages.",
    contactPerson: "N. Suwan",
    contactPhone: "+66 81 000 1009",
    contactEmail: "secretariat@example-aseanalliance.org",
    status: "inactive",
  },
  // --- Temporary long-content rows for sticky-header / no-scroll QA — remove once verified ---
  {
    id: "integrated-island-hospitality-qa",
    name: "Integrated Island Hospitality and Resort Management Holdings Corporation",
    category: "Sister Company",
    relationship: "Shared Holding Group Affiliate for Leisure and Resort Operations",
    description:
      "A diversified hospitality affiliate under the same holding group, managing a growing portfolio of resort properties, leisure clubs, and destination management operations across multiple island provinces, with a long-term mandate to support cross-referral travel packages between affiliated entities.",
    contactPerson: "Maria Fernanda Castillo-Bartolome",
    contactPhone: "+63 917 000 2001",
    contactEmail: "corporate.partnerships.office@example-integratedislandhospitality.ph",
    status: "active",
  },
  {
    id: "northern-luzon-state-college-qa",
    name: "Northern Luzon State College of Tourism, Hospitality, and Allied Sciences",
    category: "Education",
    relationship: "Long-Term Academic and Research Partner for Tourism Curriculum Development",
    description:
      "An academic institution partnered for curriculum-aligned educational tours, faculty immersion programs, and joint research initiatives on sustainable tourism practices across the northern Luzon region.",
    contactPerson: "Dr. Reynaldo Agapito Villamor-Encarnacion",
    contactPhone: "+63 917 000 2002",
    contactEmail: "linkages.and.external.affairs@example-nlsc.edu.ph",
    status: "active",
  },
];
