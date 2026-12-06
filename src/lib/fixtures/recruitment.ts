/**
 * DEV FIXTURE — Recruitment.
 *
 * Synthetic placeholder data for the UI-only milestone (master brief
 * section 9, step 2). Per the brief: "Default to open positions list;
 * pipeline/interview calendar as separate views... confirm these
 * before implementation" — the pipeline view here is a lightweight,
 * count-based preview, not a fully built candidate-tracking feature.
 * Applicant names are abbreviated initials only, consistent with the
 * rest of the HR fixtures, to avoid modeling real-looking personal
 * data for people who were never real candidates (master brief 7.3:
 * "protect sensitive employee details" extends to applicants too).
 */

export type JobOpeningStatus = "open" | "on-hold" | "closed";
export type Urgency = "normal" | "urgent";

export interface JobOpening {
  id: string;
  title: string;
  department: string;
  headcount: number;
  urgency: Urgency;
  workSetup: string;
  status: JobOpeningStatus;
  applicantCount: number;
  postedDate: string;
  deadline: string;
}

export const jobOpenings: JobOpening[] = [
  {
    id: "travel-consultant-2027",
    title: "Travel Consultant",
    department: "Corporate",
    headcount: 2,
    urgency: "urgent",
    workSetup: "Hybrid",
    status: "open",
    applicantCount: 14,
    postedDate: "2026-11-28",
    deadline: "2026-12-15",
  },
  {
    id: "marketing-associate-2027",
    title: "Marketing Associate",
    department: "Services & Brand",
    headcount: 1,
    urgency: "normal",
    workSetup: "Onsite",
    status: "open",
    applicantCount: 9,
    postedDate: "2026-11-27",
    deadline: "2026-12-20",
  },
  {
    id: "event-coordinator-2027",
    title: "Event Coordinator",
    department: "Sourcing & Events",
    headcount: 1,
    urgency: "normal",
    workSetup: "Onsite",
    status: "open",
    applicantCount: 7,
    postedDate: "2026-11-25",
    deadline: "2026-12-18",
  },
  {
    id: "operations-assistant-2027",
    title: "Operations Assistant",
    department: "Operations",
    headcount: 1,
    urgency: "normal",
    workSetup: "Onsite",
    status: "open",
    applicantCount: 6,
    postedDate: "2026-11-24",
    deadline: "2026-12-10",
  },
  {
    id: "customer-service-rep-2027",
    title: "Customer Service Representative",
    department: "Corporate",
    headcount: 2,
    urgency: "urgent",
    workSetup: "Hybrid",
    status: "open",
    applicantCount: 4,
    postedDate: "2026-11-22",
    deadline: "2026-12-05",
  },
  {
    id: "finance-officer-2026",
    title: "Finance Officer",
    department: "Finance",
    headcount: 1,
    urgency: "normal",
    workSetup: "Onsite",
    status: "closed",
    applicantCount: 11,
    postedDate: "2026-09-10",
    deadline: "2026-10-01",
  },
];

export interface PipelineStage {
  stage: string;
  count: number;
  initials: string[];
}

export const pipeline: PipelineStage[] = [
  { stage: "Applied", count: 16, initials: ["MP", "RC", "AT", "LD"] },
  { stage: "Screening", count: 8, initials: ["NB", "JB"] },
  { stage: "Interview", count: 5, initials: ["MS", "RM", "JB"] },
  { stage: "Offer", count: 3, initials: ["KC", "EJ"] },
  { stage: "Hired", count: 3, initials: ["AR", "MT", "RC"] },
];
