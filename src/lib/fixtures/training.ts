/**
 * DEV FIXTURE — Training & Development.
 *
 * Synthetic placeholder data (master brief section 9, step 2).
 * Enrollment/certification/completion tracking are proposed
 * extensions per the brief — not implemented here until confirmed.
 */

export type TrainingStatus = "active" | "scheduled" | "completed";

export interface TrainingProgram {
  id: string;
  title: string;
  audience: string;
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
    duration: "16 hrs · Face-to-Face",
    leadTrainer: "BDSM & Amadeus Philippines",
    status: "active",
    documentLabel: "Training_Plan_Amadeus.pdf",
  },
  {
    id: "sabre-gds",
    title: "Sabre Red 360 GDS Training",
    audience: "Ticketing Staff & Partner Schools",
    duration: "Annual Subscription",
    leadTrainer: "BDSM / Sabre Training Team",
    status: "active",
    documentLabel: "Sabre_Training_Proposal.pdf",
  },
  {
    id: "onboarding-task-training",
    title: "BDSM Group Task Training & Onboarding",
    audience: "New Coordinators, Marketing",
    duration: "Ongoing — Weekly Training",
    leadTrainer: "Ricardo Panta",
    status: "active",
    documentLabel: "Training_Monitor.pdf",
  },
  {
    id: "ojt-program",
    title: "Tourism OJT++ Immersion Program",
    audience: "Interns & Junior Travel Staff",
    duration: "600–1,200 Hours",
    leadTrainer: "Rizza Grace Marasigan",
    status: "scheduled",
    documentLabel: "Creative_Codes_Process_Flow.pdf",
  },
  {
    id: "tesda-enrollment",
    title: "TESDA Enrollment, Coordination & Delivery SOP",
    audience: "Training Dept. & Admin",
    duration: "Issue 1 Rev 1 (Ongoing)",
    leadTrainer: "R. Panta & Alvin C. Fadel",
    status: "active",
    documentLabel: "Process_Flow.pdf",
  },
  {
    id: "tesda-scholarship",
    title: "TESDA Scholarship Monthly Batch Tracker",
    audience: "Scholars Under TESDA / MPTF Partnership",
    duration: "Monthly Batches (3 Confirmed)",
    leadTrainer: "BDSM & Training Dept.",
    status: "completed",
    documentLabel: "Batch_Sheet.pdf",
  },
];
