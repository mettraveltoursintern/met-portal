/**
 * DEV FIXTURE — Performance.
 *
 * Synthetic placeholder data for the UI-only milestone (master brief
 * section 9, step 2). Criteria, visibility, and score thresholds are
 * not confirmed with MET. Per the brief ("do not create public
 * employee rankings by default"), there is deliberately no "Top
 * Performers" leaderboard here — scores appear only in the per-employee
 * review row/detail, never as a ranked list.
 */

export type ReviewStatus = "completed" | "in-progress" | "not-started";
export type GoalStatus = "on-track" | "completed" | "at-risk";

export interface Goal {
  text: string;
  status: GoalStatus;
}

export interface PerformanceReview {
  id: string;
  employee: string;
  department: string;
  reviewPeriod: string;
  status: ReviewStatus;
  score: number | null;
  rating: "Exceeds" | "Meets" | "Needs Improvement" | "Below Expectations" | null;
  goals: Goal[];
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
    rating: "Exceeds",
    goals: [
      { text: "Improve supplier negotiation turnaround", status: "completed" },
      { text: "Lead 2 exhibition bookings", status: "completed" },
    ],
    developmentNotes: "Strong performance; recommended for advanced sourcing training.",
  },
  {
    id: "pr-2",
    employee: "J. Bautista",
    department: "Sourcing & Events",
    reviewPeriod: "Jul – Nov 2026",
    status: "completed",
    score: 4.38,
    rating: "Meets",
    goals: [{ text: "Reduce average PR processing time", status: "on-track" }],
    developmentNotes: "Meeting expectations; continue current development plan.",
  },
  {
    id: "pr-3",
    employee: "M. Torres",
    department: "Corporate",
    reviewPeriod: "Jul – Nov 2026",
    status: "completed",
    score: 4.05,
    rating: "Needs Improvement",
    goals: [{ text: "Complete GDS fundamentals certification", status: "at-risk" }],
    developmentNotes: "Needs improvement in documentation accuracy.",
  },
  {
    id: "pr-4",
    employee: "R. Cruz",
    department: "Corporate",
    reviewPeriod: "Jul – Nov 2026",
    status: "in-progress",
    score: 4.41,
    rating: "Meets",
    goals: [{ text: "Complete onboarding milestones", status: "on-track" }],
    developmentNotes: "Review in progress — probationary period evaluation.",
  },
  {
    id: "pr-5",
    employee: "J. Dela Cruz",
    department: "HR & Admin",
    reviewPeriod: "Jul – Nov 2026",
    status: "completed",
    score: 4.65,
    rating: "Exceeds",
    goals: [{ text: "Support recruitment process improvements", status: "completed" }],
    developmentNotes: "Exceeds expectations; identified for HR coordinator track.",
  },
  {
    id: "pr-6",
    employee: "C. Villanueva",
    department: "Services & Brand",
    reviewPeriod: "Jul – Nov 2026",
    status: "not-started",
    score: null,
    rating: null,
    goals: [],
    developmentNotes: "Review not yet scheduled.",
  },
];

export type ReviewCycleStatus = "upcoming" | "planned" | "active" | "completed";

export interface ReviewCycle {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  status: ReviewCycleStatus;
}

export const reviewCycles: ReviewCycle[] = [
  { id: "rc-1", title: "Jul – Nov 2026 Cycle", startDate: "2026-07-01", endDate: "2026-11-30", status: "completed" },
  { id: "rc-2", title: "Q4 2026 Performance Review", startDate: "2026-12-01", endDate: "2026-12-15", status: "upcoming" },
  { id: "rc-3", title: "Goal Check-in (Q4)", startDate: "2026-12-08", endDate: "2026-12-08", status: "upcoming" },
  { id: "rc-4", title: "Annual Performance Review", startDate: "2027-01-10", endDate: "2027-01-24", status: "planned" },
];
