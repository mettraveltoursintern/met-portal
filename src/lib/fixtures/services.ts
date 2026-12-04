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

export type ServiceIconName =
  | "plane"
  | "hotel"
  | "tour"
  | "visa"
  | "corporate"
  | "events"
  | "education"
  | "government"
  | "cruise"
  | "insurance"
  | "documentation"
  | "ground"
  | "destination"
  | "cargo"
  | "consultancy"
  | "custom";

export interface Service {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: ServiceIconName;
}

export const services: Service[] = [
  {
    id: "airline-ticketing",
    title: "Airline Ticketing",
    description: "Domestic and international flight reservations and ticketing.",
    category: "Air & Ground",
    icon: "plane",
  },
  {
    id: "hotel-reservations",
    title: "Hotel Reservations",
    description: "Room bookings for business and leisure travel.",
    category: "Accommodation",
    icon: "hotel",
  },
  {
    id: "tour-packages",
    title: "Tour Packages",
    description: "Curated domestic and international tour programs.",
    category: "Tours & Events",
    icon: "tour",
  },
  {
    id: "visa-assistance",
    title: "Visa Assistance",
    description: "Visa processing support and documentation.",
    category: "Documentation",
    icon: "visa",
  },
  {
    id: "corporate-travel",
    title: "Corporate Travel Management",
    description: "End-to-end travel solutions for organizations.",
    category: "Corporate & Consultancy",
    icon: "corporate",
  },
  {
    id: "mice-events",
    title: "MICE & Events",
    description: "Meetings, incentives, conferences, and exhibitions.",
    category: "Tours & Events",
    icon: "events",
  },
  {
    id: "educational-tours",
    title: "Educational Tours",
    description: "Customized learning and exposure trips for institutions.",
    category: "Tours & Events",
    icon: "education",
  },
  {
    id: "government-travel",
    title: "Government Travel Services",
    description: "Accredited travel services for government accounts.",
    category: "Corporate & Consultancy",
    icon: "government",
  },
  {
    id: "cruise-bookings",
    title: "Cruise Bookings",
    description: "Reservations and packages for major cruise lines.",
    category: "Tours & Events",
    icon: "cruise",
  },
  {
    id: "travel-insurance",
    title: "Travel Insurance",
    description: "Travel protection and comprehensive coverage.",
    category: "Insurance",
    icon: "insurance",
  },
  {
    id: "travel-documentation",
    title: "Travel Documentation",
    description: "Itinerary, travel requirements, and document assistance.",
    category: "Documentation",
    icon: "documentation",
  },
  {
    id: "land-arrangements",
    title: "Land Arrangements",
    description: "Airport transfers, car rentals, and ground transportation.",
    category: "Air & Ground",
    icon: "ground",
  },
  {
    id: "destination-management",
    title: "Destination Management",
    description: "On-ground coordination and local arrangements.",
    category: "Tours & Events",
    icon: "destination",
  },
  {
    id: "cargo-support",
    title: "Travel & Cargo Support",
    description: "Coordination for travel-related cargo and special handling.",
    category: "Air & Ground",
    icon: "cargo",
  },
  {
    id: "consultancy",
    title: "Consultancy Services",
    description: "Travel, tourism, and operational advisory for organizations.",
    category: "Corporate & Consultancy",
    icon: "consultancy",
  },
  {
    id: "custom-solutions",
    title: "Customized Travel Solutions",
    description: "Tailor-fit travel programs for unique client requirements.",
    category: "Corporate & Consultancy",
    icon: "custom",
  },
];
