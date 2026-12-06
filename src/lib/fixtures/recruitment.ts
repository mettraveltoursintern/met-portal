/**
 * DEV FIXTURE — Recruitment.
 *
 * Synthetic placeholder data for the UI-only milestone (master brief
 * section 9, step 2). Per the brief: "Default to open positions list;
 * pipeline/interview calendar as separate views... confirm these
 * before implementation" — pipeline, applicant, and interview tracking
 * here are proposed extensions, not yet confirmed with MET. Candidate
 * names are fictional placeholders, not real applicants (master brief
 * 7.3: "protect sensitive employee details" extends to applicants too).
 */

export type JobOpeningStatus = "open" | "on-hold" | "closed";
export type Urgency = "normal" | "urgent";

export interface JobOpening {
  id: string;
  title: string;
  department: string;
  employmentType: "Regular" | "Probationary" | "Contractual";
  headcount: number;
  urgency: Urgency;
  workSetup: string;
  status: JobOpeningStatus;
  postedDate: string;
  deadline: string;
  description: string;
}

export const jobOpenings: JobOpening[] = [
  {
    id: "travel-consultant-2027",
    title: "Travel Consultant",
    department: "Corporate",
    employmentType: "Regular",
    headcount: 2,
    urgency: "urgent",
    workSetup: "Hybrid",
    status: "open",
    postedDate: "2026-11-28",
    deadline: "2026-12-15",
    description: "Handle client inquiries, bookings, and travel arrangements for corporate accounts.",
  },
  {
    id: "marketing-associate-2027",
    title: "Marketing Associate",
    department: "Services & Brand",
    employmentType: "Contractual",
    headcount: 1,
    urgency: "normal",
    workSetup: "Onsite",
    status: "open",
    postedDate: "2026-11-27",
    deadline: "2026-12-20",
    description: "Support marketing campaigns and promotional materials for MET's services.",
  },
  {
    id: "event-coordinator-2027",
    title: "Event Coordinator",
    department: "Sourcing & Events",
    employmentType: "Regular",
    headcount: 1,
    urgency: "normal",
    workSetup: "Onsite",
    status: "open",
    postedDate: "2026-11-25",
    deadline: "2026-12-18",
    description: "Plan and execute travel trade shows and exhibitions.",
  },
  {
    id: "operations-assistant-2027",
    title: "Operations Assistant",
    department: "Corporate",
    employmentType: "Regular",
    headcount: 1,
    urgency: "normal",
    workSetup: "Onsite",
    status: "open",
    postedDate: "2026-11-24",
    deadline: "2026-12-10",
    description: "Support day-to-day booking operations and documentation.",
  },
  {
    id: "customer-service-rep-2027",
    title: "Customer Service Representative",
    department: "Corporate",
    employmentType: "Regular",
    headcount: 2,
    urgency: "urgent",
    workSetup: "Hybrid",
    status: "open",
    postedDate: "2026-11-22",
    deadline: "2026-12-05",
    description: "Respond to customer inquiries and resolve client concerns across channels.",
  },
  {
    id: "finance-officer-2026",
    title: "Finance Officer",
    department: "Finance",
    employmentType: "Regular",
    headcount: 1,
    urgency: "normal",
    workSetup: "Onsite",
    status: "closed",
    postedDate: "2026-09-10",
    deadline: "2026-10-01",
    description: "Process financial transactions and support accurate financial reporting.",
  },
];

export type PipelineStage = "applied" | "screening" | "interview" | "offer" | "hired";

export const pipelineStageLabel: Record<PipelineStage, string> = {
  applied: "Applied",
  screening: "Screening",
  interview: "Interview",
  offer: "Offer",
  hired: "Hired",
};

export interface Candidate {
  id: string;
  name: string;
  position: string;
  jobOpeningId: string;
  department: string;
  stage: PipelineStage;
  appliedOn: string;
}

export const candidates: Candidate[] = [
  { id: "c-01", name: "M. Perez", position: "Travel Consultant", jobOpeningId: "travel-consultant-2027", department: "Corporate", stage: "applied", appliedOn: "2026-12-01" },
  { id: "c-02", name: "R. Castillo", position: "Marketing Associate", jobOpeningId: "marketing-associate-2027", department: "Services & Brand", stage: "applied", appliedOn: "2026-12-01" },
  { id: "c-03", name: "A. Fernandez", position: "Event Coordinator", jobOpeningId: "event-coordinator-2027", department: "Sourcing & Events", stage: "applied", appliedOn: "2026-11-30" },
  { id: "c-04", name: "L. Mercado", position: "Operations Assistant", jobOpeningId: "operations-assistant-2027", department: "Corporate", stage: "applied", appliedOn: "2026-11-29" },
  { id: "c-05", name: "P. Ignacio", position: "Customer Service Representative", jobOpeningId: "customer-service-rep-2027", department: "Corporate", stage: "applied", appliedOn: "2026-11-29" },
  { id: "c-06", name: "D. Aquino", position: "Travel Consultant", jobOpeningId: "travel-consultant-2027", department: "Corporate", stage: "applied", appliedOn: "2026-11-28" },
  { id: "c-07", name: "F. Lazaro", position: "Marketing Associate", jobOpeningId: "marketing-associate-2027", department: "Services & Brand", stage: "applied", appliedOn: "2026-11-28" },

  { id: "c-08", name: "N. Valdez", position: "Travel Consultant", jobOpeningId: "travel-consultant-2027", department: "Corporate", stage: "screening", appliedOn: "2026-11-26" },
  { id: "c-09", name: "J. Castro", position: "Event Coordinator", jobOpeningId: "event-coordinator-2027", department: "Sourcing & Events", stage: "screening", appliedOn: "2026-11-25" },
  { id: "c-10", name: "K. Domingo", position: "Operations Assistant", jobOpeningId: "operations-assistant-2027", department: "Corporate", stage: "screening", appliedOn: "2026-11-24" },
  { id: "c-11", name: "S. Alvarez", position: "Customer Service Representative", jobOpeningId: "customer-service-rep-2027", department: "Corporate", stage: "screening", appliedOn: "2026-11-23" },
  { id: "c-12", name: "T. Navarro", position: "Marketing Associate", jobOpeningId: "marketing-associate-2027", department: "Services & Brand", stage: "screening", appliedOn: "2026-11-22" },

  { id: "c-13", name: "E. Ramos", position: "Travel Consultant", jobOpeningId: "travel-consultant-2027", department: "Corporate", stage: "interview", appliedOn: "2026-11-18" },
  { id: "c-14", name: "V. Morales", position: "Event Coordinator", jobOpeningId: "event-coordinator-2027", department: "Sourcing & Events", stage: "interview", appliedOn: "2026-11-17" },
  { id: "c-15", name: "C. Marquez", position: "Customer Service Representative", jobOpeningId: "customer-service-rep-2027", department: "Corporate", stage: "interview", appliedOn: "2026-11-16" },
  { id: "c-16", name: "G. Salonga", position: "Operations Assistant", jobOpeningId: "operations-assistant-2027", department: "Corporate", stage: "interview", appliedOn: "2026-11-15" },

  { id: "c-17", name: "H. Bermudez", position: "Travel Consultant", jobOpeningId: "travel-consultant-2027", department: "Corporate", stage: "offer", appliedOn: "2026-11-05" },
  { id: "c-18", name: "I. Teves", position: "Marketing Associate", jobOpeningId: "marketing-associate-2027", department: "Services & Brand", stage: "offer", appliedOn: "2026-11-04" },

  { id: "c-19", name: "O. Villareal", position: "Finance Officer", jobOpeningId: "finance-officer-2026", department: "Finance", stage: "hired", appliedOn: "2026-09-20" },
  { id: "c-20", name: "W. Pascual", position: "Finance Officer", jobOpeningId: "finance-officer-2026", department: "Finance", stage: "hired", appliedOn: "2026-09-18" },
];

export interface InterviewSlot {
  id: string;
  candidateId: string;
  candidateName: string;
  position: string;
  date: string;
  time: string;
  interviewer: string;
}

export const interviews: InterviewSlot[] = [
  { id: "int-01", candidateId: "c-13", candidateName: "E. Ramos", position: "Travel Consultant", date: "2026-12-08", time: "10:00 AM", interviewer: "M. Torres" },
  { id: "int-02", candidateId: "c-14", candidateName: "V. Morales", position: "Event Coordinator", date: "2026-12-08", time: "2:00 PM", interviewer: "J. Bautista" },
  { id: "int-03", candidateId: "c-15", candidateName: "C. Marquez", position: "Customer Service Representative", date: "2026-12-09", time: "10:00 AM", interviewer: "E. Garcia" },
  { id: "int-04", candidateId: "c-16", candidateName: "G. Salonga", position: "Operations Assistant", date: "2026-12-10", time: "11:30 AM", interviewer: "M. Torres" },
];
