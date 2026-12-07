/**
 * DEV FIXTURE — 16 Services Offered.
 *
 * Synthetic placeholder catalog for the UI-only milestone (master
 * brief section 9, step 2). This list mirrors the service names shown
 * in the generated UI reference (services-catalog.png), but per the
 * brief it is illustrative only — "do not fabricate the 16 official
 * services... get authoritative catalog from MET." Replace with the
 * real catalog once MET supplies it.
 */

export interface Service {
  id: string;
  title: string;
  description: string;
  category: string;
}

export const services: Service[] = [
  {
    id: "airline-ticketing",
    title: "Airline Ticketing",
    description: "Domestic and international flight reservations and ticketing.",
    category: "Air & Ground",
  },
  {
    id: "hotel-reservations",
    title: "Hotel Reservations",
    description: "Room bookings for business and leisure travel.",
    category: "Accommodation",
  },
  {
    id: "tour-packages",
    title: "Tour Packages",
    description: "Curated domestic and international tour programs.",
    category: "Tours & Events",
  },
  {
    id: "visa-assistance",
    title: "Visa Assistance",
    description: "Visa processing support and documentation.",
    category: "Documentation",
  },
  {
    // --- Temporarily lengthened for sticky-header / column-width QA — revert once verified ---
    id: "corporate-travel",
    title: "Corporate Travel Management and End-to-End Business Travel Program Administration",
    description:
      "End-to-end travel solutions for organizations, covering policy-compliant booking, approval routing, traveler duty-of-care coordination, expense reconciliation, and ongoing account management for corporate, government, and institutional clients with recurring travel needs across multiple departments and regional offices.",
    category: "Corporate & Consultancy",
  },
  {
    id: "mice-events",
    title: "MICE & Events",
    description: "Meetings, incentives, conferences, and exhibitions.",
    category: "Tours & Events",
  },
  {
    id: "educational-tours",
    title: "Educational Tours",
    description: "Customized learning and exposure trips for institutions.",
    category: "Tours & Events",
  },
  {
    id: "government-travel",
    title: "Government Travel Services",
    description: "Accredited travel services for government accounts.",
    category: "Corporate & Consultancy",
  },
  {
    id: "cruise-bookings",
    title: "Cruise Bookings",
    description: "Reservations and packages for major cruise lines.",
    category: "Tours & Events",
  },
  {
    id: "travel-insurance",
    title: "Travel Insurance",
    description: "Travel protection and comprehensive coverage.",
    category: "Insurance",
  },
  {
    id: "travel-documentation",
    title: "Travel Documentation",
    description: "Itinerary, travel requirements, and document assistance.",
    category: "Documentation",
  },
  {
    id: "land-arrangements",
    title: "Land Arrangements",
    description: "Airport transfers, car rentals, and ground transportation.",
    category: "Air & Ground",
  },
  {
    id: "destination-management",
    title: "Destination Management",
    description: "On-ground coordination and local arrangements.",
    category: "Tours & Events",
  },
  {
    id: "cargo-support",
    title: "Travel & Cargo Support",
    description: "Coordination for travel-related cargo and special handling.",
    category: "Air & Ground",
  },
  {
    id: "consultancy",
    title: "Consultancy Services",
    description: "Travel, tourism, and operational advisory for organizations.",
    category: "Corporate & Consultancy",
  },
  {
    // --- Temporarily lengthened for sticky-header / column-width QA — revert once verified ---
    id: "custom-solutions",
    title: "Customized Travel Solutions and Bespoke Itinerary Design for Special Requirements",
    description:
      "Tailor-fit travel programs for unique client requirements, including accessibility accommodations, dietary and cultural considerations, multi-destination routing, and specialized logistics for clients whose itineraries fall outside standard package offerings.",
    category: "Corporate & Consultancy",
  },
];
