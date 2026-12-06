/**
 * DEV FIXTURE — Expenses.
 *
 * Synthetic placeholder data for the UI-only milestone (master brief
 * section 9, step 2). Figures are illustrative only, not MET's actual
 * operational expenses. Status distinguishes posted (counted in
 * totals) from pending (awaiting approval, excluded from totals per
 * master brief 7.2: "Sum included, posted expense records").
 */

export type ExpenseStatus = "posted" | "pending";

export interface ExpenseRecord {
  id: string;
  date: string;
  description: string;
  category: string;
  department: string;
  amount: number;
  status: ExpenseStatus;
}

export const expenseCategories = [
  "Travel",
  "Office & Admin",
  "Marketing",
  "Training & Dev.",
  "Operations",
] as const;

export const expenses: ExpenseRecord[] = [
  {
    id: "exp-001",
    date: "2026-11-28",
    description: "Client Site Visit — Cebu",
    category: "Travel",
    department: "Operations",
    amount: 18750,
    status: "posted",
  },
  {
    id: "exp-002",
    date: "2026-11-26",
    description: "Office Supplies (November)",
    category: "Office & Admin",
    department: "HR & Admin",
    amount: 6450,
    status: "posted",
  },
  {
    id: "exp-003",
    date: "2026-11-24",
    description: "Facebook Ads — Campaign #412",
    category: "Marketing",
    department: "Services & Brand",
    amount: 25000,
    status: "posted",
  },
  {
    id: "exp-004",
    date: "2026-11-20",
    description: "Team Training — Customer Service",
    category: "Training & Dev.",
    department: "HR & Admin",
    amount: 12500,
    status: "posted",
  },
  {
    id: "exp-005",
    date: "2026-11-18",
    description: "Event Materials — Partner Summit",
    category: "Operations",
    department: "Sourcing & Events",
    amount: 32000,
    status: "pending",
  },
  {
    id: "exp-006",
    date: "2026-11-15",
    description: "Printer Toner & Stationery",
    category: "Office & Admin",
    department: "HR & Admin",
    amount: 3200,
    status: "posted",
  },
  {
    id: "exp-007",
    date: "2026-11-12",
    description: "GDS Subscription Renewal",
    category: "Operations",
    department: "Sourcing & Events",
    amount: 15800,
    status: "pending",
  },
  {
    id: "exp-008",
    date: "2026-11-08",
    description: "Social Media Content Shoot",
    category: "Marketing",
    department: "Services & Brand",
    amount: 9600,
    status: "posted",
  },
];
