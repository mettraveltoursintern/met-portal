/**
 * DEV FIXTURE — Company Policies.
 *
 * Synthetic placeholder data (master brief section 9, step 2). This
 * module is a proposed addition, not an approved HR specification.
 * Publish/retire workflow is not implemented — versions shown here
 * are illustrative only.
 */

export type PolicyStatus = "published" | "draft" | "under-review";

export interface Policy {
  id: string;
  title: string;
  category: string;
  version: string;
  status: PolicyStatus;
  effectiveDate: string;
  documentLabel: string;
  summary: string;
}

export const policies: Policy[] = [
  {
    id: "code-of-conduct",
    title: "Employee Code of Conduct",
    category: "General",
    version: "v2.0",
    status: "published",
    effectiveDate: "2026-11-28",
    documentLabel: "Code_of_Conduct_v2.0.pdf",
    summary: "Standards of behavior and professional conduct expected of all employees.",
  },
  {
    id: "leave-policy",
    title: "Leave Policy",
    category: "Leave & Benefits",
    version: "v1.3",
    status: "published",
    effectiveDate: "2026-11-20",
    documentLabel: "Leave_Policy_v1.3.pdf",
    summary: "Types of leave, eligibility, entitlements, and the approval process.",
  },
  {
    id: "attendance-policy",
    title: "Attendance & Punctuality Policy",
    category: "Workplace",
    version: "v1.2",
    status: "published",
    effectiveDate: "2026-11-18",
    documentLabel: "Attendance_Policy_v1.2.pdf",
    summary: "Work hours, timekeeping, and attendance rules.",
  },
  {
    id: "compensation-policy",
    title: "Compensation & Benefits Policy",
    category: "Compensation",
    version: "v1.1",
    status: "published",
    effectiveDate: "2026-11-15",
    documentLabel: "Compensation_Policy_v1.1.pdf",
    summary: "Salaries, incentives, and employee benefits.",
  },
  {
    id: "travel-expense-policy",
    title: "Travel & Expense Policy",
    category: "Operations",
    version: "v1.4",
    status: "under-review",
    effectiveDate: "2026-11-10",
    documentLabel: "Travel_Expense_Policy_v1.4_DRAFT.pdf",
    summary: "Business travel, booking, and reimbursement guidelines.",
  },
  {
    id: "safety-policy",
    title: "Health, Safety & Security Policy",
    category: "Compliance",
    version: "v1.2",
    status: "published",
    effectiveDate: "2026-11-08",
    documentLabel: "Safety_Policy_v1.2.pdf",
    summary: "Workplace safety, employee well-being, and security protocols.",
  },
];
