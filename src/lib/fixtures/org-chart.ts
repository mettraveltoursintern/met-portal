/**
 * DEV FIXTURE — Organizational Chart.
 *
 * Synthetic placeholder data for the UI-only milestone (master brief
 * section 9, step 2). Names, exact titles, and the reporting structure
 * here are illustrative only — not MET's verified organizational
 * hierarchy. Replace with real, data-backed records (manager/parent
 * position references) once HR confirms the actual structure.
 *
 * A flat list with `reportsTo` references, not a hand-nested tree —
 * see master brief 6 ("use a data-backed hierarchy... not a static
 * invented tree"). `lib/org-chart.ts` turns this into a tree at render
 * time and guards against cycles.
 */

export interface OrgPosition {
  id: string;
  title: string;
  department: string;
  /** Omitted or null for a vacant position. */
  employeeName?: string | null;
  reportsTo: string | null;
}

export const orgPositions: OrgPosition[] = [
  { id: "ceo", title: "Chief Executive Officer", department: "Executive", employeeName: "A. Reyes", reportsTo: null },
  { id: "coo", title: "Chief Operating Officer", department: "Executive", employeeName: "F. Moghaddasi", reportsTo: "ceo" },

  { id: "hr-head", title: "Head of HR & Admin", department: "HR & Admin", employeeName: "E. Garcia", reportsTo: "coo" },
  { id: "finance-head", title: "Finance Manager", department: "Finance", employeeName: "B. Decena", reportsTo: "coo" },
  { id: "compliance-head", title: "Quality & Compliance Officer", department: "Compliance", employeeName: "A. Easel", reportsTo: "coo" },
  { id: "sales-head", title: "Sales & Marketing Lead", department: "Sales & Marketing", employeeName: null, reportsTo: "coo" },
  { id: "ops-head", title: "Tours & Events Operations Supervisor", department: "Sourcing & Events", employeeName: "R. Marasigan", reportsTo: "coo" },
  { id: "booking-head", title: "Booking & Ticketing Supervisor", department: "Sourcing & Events", employeeName: "M. Santos", reportsTo: "coo" },
  { id: "logistics-head", title: "Ground Transport & Logistics Coordinator", department: "Operations", employeeName: null, reportsTo: "coo" },

  { id: "sales-bdo", title: "Business Development Officer", department: "Sales & Marketing", employeeName: "J. Dela Cruz", reportsTo: "sales-head" },

  { id: "tour-coord", title: "Tour Coordinator", department: "Sourcing & Events", employeeName: "C. Villanueva", reportsTo: "ops-head" },
  { id: "events-coord", title: "Events Coordinator", department: "Sourcing & Events", employeeName: "P. Ramos", reportsTo: "ops-head" },

  { id: "airline-officer", title: "Airline Reservations & Ticketing Officer", department: "Sourcing & Events", employeeName: "L. Cruz", reportsTo: "booking-head" },
  { id: "hotel-officer", title: "Hotel & Travel Servicing Officer", department: "Sourcing & Events", employeeName: "N. Bautista", reportsTo: "booking-head" },
  { id: "visa-officer", title: "Visa & Travel Documentation Officer", department: "Sourcing & Events", employeeName: null, reportsTo: "booking-head" },

  { id: "dispatch-staff", title: "Dispatch & Services Staff", department: "Operations", employeeName: "R. Torres", reportsTo: "logistics-head" },
];
