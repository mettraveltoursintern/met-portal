/**
 * DEV FIXTURE — Upcoming Exhibitions.
 *
 * Synthetic placeholder data for the UI-only milestone (master brief
 * section 9, step 2). Event dates and budgets mirror the shape of the
 * original mockup (a9) but are not authoritative — see master brief
 * 6: "Generated event dates and budgets are not authoritative." All
 * figures use a single currency (PHP) to avoid the duplicate-
 * accounting risk of mixing currencies across the summary totals.
 */

export type ExhibitionStatus = "confirmed" | "planning" | "under-review";

export interface Exhibition {
  id: string;
  code: string;
  name: string;
  scope: string;
  venue: string;
  location: string;
  startDate: string;
  endDate: string;
  lead: string;
  team: string[];
  boothRef: string;
  totalBudget: number;
  committed: number;
  status: ExhibitionStatus;
}

export const exhibitions: Exhibition[] = [
  {
    id: "ptaa-2027",
    code: "EX-2027-01",
    name: "PTAA Travel Tour Expo 2027",
    scope: "Local B2C",
    venue: "SMX Convention Center",
    location: "Pasay, PH",
    startDate: "2027-02-05",
    endDate: "2027-02-07",
    lead: "M. Santos",
    team: ["MS", "JB", "CV"],
    boothRef: "Hall 2, Booth A18",
    totalBudget: 450000,
    committed: 322000,
    status: "confirmed",
  },
  {
    id: "itb-berlin-2027",
    code: "EX-2027-02",
    name: "ITB Berlin 2027",
    scope: "International Trade Show",
    venue: "Messe Berlin",
    location: "Berlin, DE",
    startDate: "2027-03-09",
    endDate: "2027-03-13",
    lead: "C. Villanueva",
    team: ["CV", "PR", "AR", "MT"],
    boothRef: "Hall 5, Booth B04",
    totalBudget: 980000,
    committed: 410000,
    status: "planning",
  },
  {
    id: "atm-dubai-2027",
    code: "EX-2027-03",
    name: "Arabian Travel Market (ATM)",
    scope: "International Trade Show",
    venue: "Dubai World Trade Centre",
    location: "Dubai, UAE",
    startDate: "2027-04-26",
    endDate: "2027-04-29",
    lead: "R. Marasigan",
    team: ["RM", "AE"],
    boothRef: "Hall 3, Booth C22",
    totalBudget: 720000,
    committed: 150000,
    status: "under-review",
  },
  {
    id: "wtm-london-2027",
    code: "EX-2027-04",
    name: "World Travel Market (WTM) London",
    scope: "International Trade Show",
    venue: "ExCeL London",
    location: "London, UK",
    startDate: "2027-11-08",
    endDate: "2027-11-10",
    lead: "P. Ramos",
    team: ["PR"],
    boothRef: "To be confirmed",
    totalBudget: 850000,
    committed: 0,
    status: "under-review",
  },
  {
    id: "ibtm-asia-2027",
    code: "EX-2027-05",
    name: "IBTM Asia Pacific 2027",
    scope: "Corporate & MICE",
    venue: "Marina Bay Sands",
    location: "Singapore, SG",
    startDate: "2027-05-19",
    endDate: "2027-05-21",
    lead: "A. Easel",
    team: ["AE", "BD", "RC"],
    boothRef: "Hall 1, Booth D09",
    totalBudget: 540000,
    committed: 228000,
    status: "confirmed",
  },
  {
    id: "philippine-travel-mart-2027",
    code: "EX-2027-06",
    name: "Philippine Travel Mart (PTM)",
    scope: "Local B2C",
    venue: "SMX Convention Center",
    location: "Pasay, PH",
    startDate: "2027-09-05",
    endDate: "2027-09-07",
    lead: "M. Santos",
    team: ["MS", "JB"],
    boothRef: "Hall 1, Booth A05",
    totalBudget: 310000,
    committed: 60000,
    status: "planning",
  },
];
