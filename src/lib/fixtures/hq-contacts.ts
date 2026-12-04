/**
 * DEV FIXTURE — Clark HQ staff contact directory.
 *
 * Synthetic placeholder data for the UI-only milestone (master brief
 * section 9, step 2). No verified HQ staff directory was supplied, so
 * names are abbreviated placeholders (consistent with the convention
 * used in lib/fixtures/org-chart.ts) rather than real personnel
 * records. Replace once HR confirms the actual directory — see master
 * brief 7.3 on protecting sensitive employee details.
 */

export interface HqContact {
  id: string;
  name: string;
  position: string;
  department: string;
  phone: string;
  email: string;
  status: "active" | "on-leave";
}

export const hqContacts: HqContact[] = [
  {
    id: "hr-head",
    name: "E. Garcia",
    position: "Head of HR and Admin",
    department: "HR & Admin",
    phone: "+63 917 000 2001",
    email: "e.garcia@example-met.ph",
    status: "active",
  },
  {
    id: "finance-head",
    name: "B. Decena",
    position: "Finance Manager",
    department: "Finance",
    phone: "+63 917 000 2002",
    email: "b.decena@example-met.ph",
    status: "active",
  },
  {
    id: "corporate-affairs",
    name: "R. Marasigan",
    position: "Corporate Affairs Lead",
    department: "Corporate",
    phone: "+63 917 000 2003",
    email: "r.marasigan@example-met.ph",
    status: "active",
  },
  {
    id: "compliance",
    name: "A. Easel",
    position: "Quality and Compliance Officer",
    department: "Compliance",
    phone: "+63 917 000 2004",
    email: "a.easel@example-met.ph",
    status: "on-leave",
  },
  {
    id: "travel-ops",
    name: "M. Santos",
    position: "Booking & Ticketing Supervisor",
    department: "Sourcing & Events",
    phone: "+63 917 000 2005",
    email: "m.santos@example-met.ph",
    status: "active",
  },
];
