/**
 * DEV FIXTURE — Training & Development.
 *
 * The `trainingPrograms` list and lead-trainer names reflect real
 * training initiatives described in the master brief context pack —
 * they are not fictional placeholders. Enrollment, completion, and
 * certification tracking, however, are proposed extensions per the
 * brief ("not implemented here until confirmed") — those sections use
 * illustrative data tied to the app's existing synthetic employee
 * roster (never real staff), and are clearly bannered in the UI as
 * unconfirmed.
 */

export type TrainingStatus = "active" | "scheduled" | "completed";

export interface TrainingProgram {
  id: string;
  title: string;
  audience: string;
  category: string;
  format: string;
  duration: string;
  leadTrainer: string;
  status: TrainingStatus;
  documentLabel: string;
}

export const trainingPrograms: TrainingProgram[] = [
  {
    id: "amadeus-essentials",
    title: "Amadeus Reservations Essentials",
    audience: "Travel Consultants",
    category: "GDS & Reservations",
    format: "Face-to-Face",
    duration: "16 hrs",
    leadTrainer: "BDSM & Amadeus Philippines",
    status: "active",
    documentLabel: "Training_Plan_Amadeus.pdf",
  },
  {
    id: "sabre-gds",
    title: "Sabre Red 360 GDS Training",
    audience: "Ticketing Staff & Partner Schools",
    category: "GDS & Reservations",
    format: "Online",
    duration: "Annual Subscription",
    leadTrainer: "BDSM / Sabre Training Team",
    status: "active",
    documentLabel: "Sabre_Training_Proposal.pdf",
  },
  {
    id: "onboarding-task-training",
    title: "BDSM Group Task Training & Onboarding",
    audience: "New Coordinators, Marketing",
    category: "Onboarding & OJT",
    format: "Hybrid",
    duration: "Ongoing — Weekly",
    leadTrainer: "Ricardo Panta",
    status: "active",
    documentLabel: "Training_Monitor.pdf",
  },
  {
    id: "ojt-program",
    title: "Tourism OJT++ Immersion Program",
    audience: "Interns & Junior Travel Staff",
    category: "Onboarding & OJT",
    format: "Face-to-Face",
    duration: "600–1,200 Hours",
    leadTrainer: "Rizza Grace Marasigan",
    status: "scheduled",
    documentLabel: "Creative_Codes_Process_Flow.pdf",
  },
  {
    id: "tesda-enrollment",
    title: "TESDA Enrollment, Coordination & Delivery SOP",
    audience: "Training Dept. & Admin",
    category: "Compliance & Coordination",
    format: "Face-to-Face",
    duration: "Issue 1 Rev 1 (Ongoing)",
    leadTrainer: "R. Panta & Alvin C. Fadel",
    status: "active",
    documentLabel: "Process_Flow.pdf",
  },
  {
    id: "tesda-scholarship",
    title: "TESDA Scholarship Monthly Batch Tracker",
    audience: "Scholars Under TESDA / MPTF Partnership",
    category: "Compliance & Coordination",
    format: "Hybrid",
    duration: "Monthly Batches (3 Confirmed)",
    leadTrainer: "BDSM & Training Dept.",
    status: "completed",
    documentLabel: "Batch_Sheet.pdf",
  },
];

/**
 * Illustrative only — ties the app's existing synthetic employee
 * roster to the real program list above, to preview an enrollment
 * view. Not confirmed MET enrollment data.
 */
export type EnrollmentStatus = "enrolled" | "in-progress" | "completed";

export interface Enrollment {
  id: string;
  employee: string;
  department: string;
  programId: string;
  enrolledOn: string;
  status: EnrollmentStatus;
}

export const enrollments: Enrollment[] = [
  { id: "en-1", employee: "M. Torres", department: "Corporate", programId: "amadeus-essentials", enrolledOn: "2026-11-10", status: "in-progress" },
  { id: "en-2", employee: "R. Cruz", department: "Corporate", programId: "amadeus-essentials", enrolledOn: "2026-11-10", status: "enrolled" },
  { id: "en-3", employee: "M. Santos", department: "Sourcing & Events", programId: "sabre-gds", enrolledOn: "2026-10-05", status: "completed" },
  { id: "en-4", employee: "A. Reyes", department: "Sourcing & Events", programId: "sabre-gds", enrolledOn: "2026-10-05", status: "in-progress" },
  { id: "en-5", employee: "C. Villanueva", department: "Services & Brand", programId: "onboarding-task-training", enrolledOn: "2026-11-20", status: "enrolled" },
  { id: "en-6", employee: "J. Dela Cruz", department: "HR & Admin", programId: "tesda-enrollment", enrolledOn: "2026-09-15", status: "completed" },
  { id: "en-7", employee: "J. Bautista", department: "Sourcing & Events", programId: "tesda-scholarship", enrolledOn: "2026-09-01", status: "completed" },
];

/**
 * Illustrative only, same basis as `enrollments` above — not
 * confirmed MET certification records.
 */
export interface Certification {
  id: string;
  employee: string;
  certificationName: string;
  programId: string;
  issuedOn: string;
  expiresOn: string | null;
}

export const certifications: Certification[] = [
  { id: "cert-1", employee: "M. Santos", certificationName: "Sabre Red 360 Proficiency", programId: "sabre-gds", issuedOn: "2026-10-20", expiresOn: "2027-10-20" },
  { id: "cert-2", employee: "J. Dela Cruz", certificationName: "TESDA Coordination SOP Completion", programId: "tesda-enrollment", issuedOn: "2026-09-25", expiresOn: null },
  { id: "cert-3", employee: "J. Bautista", certificationName: "TESDA Scholarship Batch Completion", programId: "tesda-scholarship", issuedOn: "2026-09-10", expiresOn: null },
];
