/**
 * Service page content. Everything here is taken from MET's own website
 * (the page noted in `source`). Services without published information have
 * no entry, and their page says the details are pending — nothing is invented.
 */
export interface ServiceDetail {
  overview: string;
  lists?: { heading: string; items: string[] }[];
  source: string;
}

const SITE = "https://metholiday.ph";

export const serviceDetails: Record<string, ServiceDetail> = {
  "international-visa": {
    overview: "Anyone travelling overseas requires an important document known as a visa; without it no one is allowed to enter the country.",
    lists: [
      { heading: "Visa types", items: ["Business visa", "Entry visa", "Student visa", "Working visa", "Tourist visa", "Transit visa", "Medical visa"] },
      { heading: "Country visas", items: ["Japan", "Korea", "Schengen", "United States", "Dubai", "India", "Turkey", "Egypt", "China", "Vietnam", "Indonesia", "Australia", "Thailand"] },
    ],
    source: `${SITE}/visa-complance/`,
  },
  "vip-services": {
    overview: "Specialized, exclusive services tailored to the needs of VIP travellers.",
    lists: [{ heading: "Services included", items: ["Meet & greet", "Fast-track security", "Lounge access", "Expedited immigration and customs", "Personalized assistance", "Port services", "VIP transfers", "Aircraft boarding assistance", "Special requests"] }],
    source: `${SITE}/vip-services/`,
  },
  "tour-packages": {
    overview: "Pre-packaged itineraries that combine transportation, accommodation, activities and sometimes meals.",
    lists: [{ heading: "Included in the package", items: ["Itinerary", "Meals", "Transportation", "Accommodation", "Activities", "Hotel reservation", "Ticketing"] }],
    source: `${SITE}/tour-packages/`,
  },
  "adventure-tours": {
    overview: "Outdoor adventure tours in the Philippines.",
    lists: [{ heading: "Tours offered", items: ["Sky diving package", "Camping tour", "Hiking tour", "Diving tour"] }],
    source: `${SITE}/services/`,
  },
  "educational-tours": {
    overview: "Educational tours in the Philippines that give students and learners the opportunity to explore cultural, historical, natural and scientific sites.",
    lists: [{ heading: "Tour types", items: ["Historical and cultural tours", "Nature and environmental tours", "Science and technology tours", "Agricultural tours", "Industrial tours", "Educational theme parks", "International education"] }],
    source: `${SITE}/educational-tour/`,
  },
  "land-arrangements": {
    overview: "Car rental: vehicles provided for temporary use for a set duration and returned when your needs are met.",
    lists: [{ heading: "Vehicle types", items: ["Economy cars", "Compact cars", "Mid-size cars", "Full-size cars", "Sedans", "SUVs", "Minivans", "Convertibles", "Luxury cars", "Trucks"] }],
    source: `${SITE}/car-rentals/`,
  },
  "retail-merchandise": {
    overview: "Showcase your love for aviation with our stylish and high-quality aviation merchandise.",
    source: `${SITE}/aviation-merchandise/`,
  },
  "cruise-bookings": {
    overview: "Cruise booking in partnership with cruise lines, covering a range of itineraries.",
    lists: [{ heading: "Cruise lines", items: ["Carnival Cruise Line", "Royal Caribbean", "Star Cruises", "SuperStar Virgo", "2GO Travel", "Seabourn"] }],
    source: `${SITE}/cruise-reservation/`,
  },
  "travel-insurance": {
    overview: "Travel insurance for your trip, with the coverage items listed below. Terms and limits depend on the policy.",
    lists: [{ heading: "Coverage items", items: ["Trip cancellation or interruption", "Medical expenses and emergency", "Trip delay or missed connection", "Lost, stolen or delayed baggage", "Emergency evacuation or repatriation", "Personal liability", "Travel assistance service"] }],
    source: `${SITE}/travel-insurance/`,
  },
  "student-training": {
    overview: "Training programs in the travel and tourism industry.",
    lists: [{ heading: "Training programs", items: ["Sabre GDS training program", "Airport familiarization tour", "Tour guiding"] }],
    source: `${SITE}/student-training/`,
  },
};

export const PENDING_DESCRIPTION = "Official description pending MET confirmation.";

/** Seed records still carry the "pending" line; show the published overview instead where one exists. */
export function serviceSummary(service: { id: string; description: string }) {
  const d = service.description;
  return !d || d === PENDING_DESCRIPTION ? serviceDetails[service.id]?.overview ?? d : d;
}

/** Seed services that ship with a photo in /public/images/services. */
export const serviceImages: Record<string, string> = {
  "immigration-consultancy": "immigration-consultancy.jpg",
  "domestic-immigration": "domestic-immigration.jpg",
  "international-visa": "international-visa.jpg",
  "vip-services": "vip-services.jpg",
  "tour-packages": "holiday-packages.jpg",
  "adventure-tours": "adventure-tours.jpg",
  "educational-tours": "educational-tours.jpg",
  "land-arrangements": "transportation-services.jpg",
  "hotel-reservations": "hotel-accommodation.jpg",
  "airline-ticketing": "flight-booking.jpg",
  "retail-merchandise": "retail-merchandise.jpg",
  "hr-solutions": "hr-solutions.jpg",
  "cruise-bookings": "cruise-booking.jpg",
  "medical-tours": "medical-tours.jpg",
  "travel-insurance": "travel-insurance.jpg",
  "student-training": "student-training.jpg",
};

export function servicePhoto(service: { id: string; image?: string }) {
  if (service.image) return service.image;
  const file = serviceImages[service.id];
  return file ? `/images/services/${file}` : "";
}

/** Attribution for CC BY photos, shown in the popup. */
export const photoCredits: Record<string, string> = {
  "international-visa": "Photo: Jon Evans, CC BY 2.0, via Wikimedia Commons (cropped)",
  "vip-services": "Photo: Wide Awake!, CC BY 4.0, via Wikimedia Commons (cropped)",
  "tour-packages": "Photo: Vyacheslav Argenberg, CC BY 4.0, via Wikimedia Commons (cropped)",
  "adventure-tours": "Photo: Myles Kadusale, CC BY 3.0, via Wikimedia Commons (cropped)",
  "educational-tours": "Photo: Vyacheslav Argenberg, CC BY 4.0, via Wikimedia Commons (cropped)",
  "hotel-reservations": "Photo: Mats Sjödin, CC BY 3.0, via Wikimedia Commons (cropped)",
  "airline-ticketing": "Photo: RM Bulseco from Davao City, Philippines, CC BY 2.0, via Wikimedia Commons (cropped)",
  "hr-solutions": "Photo: j_0_n, CC BY 2.0, via Wikimedia Commons (cropped)",
  "cruise-bookings": "Photo: Andrew Bone from Weymouth, England, CC BY 2.0, via Wikimedia Commons (cropped)",
  "travel-insurance": "Photo: Familydestinationsguide.com Images, CC BY 2.0, via Wikimedia Commons (cropped)"
};
