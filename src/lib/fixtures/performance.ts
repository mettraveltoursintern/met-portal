/**
 * DEV FIXTURE — Performance.
 *
 * Synthetic placeholder data for the UI-only milestone (master brief
 * section 9, step 2). Criteria, visibility, and score thresholds are
 * not confirmed with MET. Per the brief ("do not create public
 * employee rankings by default"), the list is not sorted or displayed
 * by score — scores only appear in the per-employee detail view.
 */

export type ReviewStatus = "completed" | "in-progress" | "not-started";

export interface PerformanceReview {
  id: string;
  employee: string;
  department: string;
  reviewPeriod: string;
  status: ReviewStatus;
  score: number | null;
  goals: string[];
  developmentNotes: string;
}

export const performanceReviews: PerformanceReview[] = [
  {
    id: "pr-1",
    employee: "A. Reyes",
    department: "Sourcing & Events",
    reviewPeriod: "Jul – Nov 2026",
    status: "completed",
    score: 4.72,
    goals: ["Improve supplier negotiation turnaround", "Lead 2 exhibition bookings"],
    developmentNotes: "Strong performance; recommended for advanced sourcing training.",
  },
  {
    id: "pr-2",
    employee: "J. Bautista",
    department: "Sourcing & Events",
    reviewPeriod: "Jul – Nov 2026",
    status: "completed",
    score: 4.38,
    goals: ["Reduce average PR processing time"],
    developmentNotes: "Meeting expectations; continue current development plan.",
  },
  {
    id: "pr-3",
    employee: "M. Torres",
    department: "Corporate",
    reviewPeriod: "Jul – Nov 2026",
    status: "completed",
    score: 4.05,
    goals: ["Complete GDS fundamentals certification"],
    developmentNotes: "Needs improvement in documentation accuracy.",
  },
  {
    id: "pr-4",
    employee: "R. Cruz",
    department: "Corporate",
    reviewPeriod: "Jul – Nov 2026",
    status: "in-progress",
    score: null,
    goals: ["Complete onboarding milestones"],
    developmentNotes: "Review in progress — probationary period evaluation.",
  },
  {
    id: "pr-5",
    employee: "J. Dela Cruz",
    department: "HR & Admin",
    reviewPeriod: "Jul – Nov 2026",
    status: "completed",
    score: 4.65,
    goals: ["Support recruitment process improvements"],
    developmentNotes: "Exceeds expectations; identified for HR coordinator track.",
  },
  {
    id: "pr-6",
    employee: "C. Villanueva",
    department: "Services & Brand",
    reviewPeriod: "Jul – Nov 2026",
    status: "not-started",
    score: null,
    goals: [],
    developmentNotes: "Review not yet scheduled.",
  },
];
