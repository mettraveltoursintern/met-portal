/**
 * DEV FIXTURE — Company Policies.
 *
 * Synthetic placeholder data (master brief section 9, step 2). This
 * module is a proposed addition, not an approved HR specification.
 * Publish/retire workflow is not implemented — versions shown here
 * are illustrative only. Acknowledgment tracking is a further proposed
 * extension, bannered separately in the UI, tied only to the app's
 * existing synthetic employee roster, never real staff.
 */

export type PolicyStatus = "published" | "draft" | "under-review";

export interface Policy {
  id: string;
  title: string;
  category: string;
  version: string;
  status: PolicyStatus;
  effectiveDate: string;
  nextReviewDate: string;
  documentLabel: string;
  summary: string;
  keyProvisions: string[];
}

export const policies: Policy[] = [
  {
    id: "code-of-conduct",
    title: "Employee Code of Conduct",
    category: "General",
    version: "v2.0",
    status: "published",
    effectiveDate: "2026-11-28",
    nextReviewDate: "2027-11-28",
    documentLabel: "Code_of_Conduct_v2.0.pdf",
    summary: "Standards of behavior and professional conduct expected of all employees.",
    keyProvisions: [
      "Professional conduct and workplace behavior standards",
      "Conflict of interest and confidentiality expectations",
      "Reporting channels for policy violations",
    ],
  },
  {
    id: "leave-policy",
    title: "Leave Policy",
    category: "Leave & Benefits",
    version: "v1.3",
    status: "published",
    effectiveDate: "2026-11-20",
    nextReviewDate: "2027-11-20",
    documentLabel: "Leave_Policy_v1.3.pdf",
    summary: "Types of leave, eligibility, entitlements, and the approval process.",
    keyProvisions: [
      "Types of leave (e.g. Vacation, Sick, Emergency, and Others)",
      "Leave entitlements and eligibility",
      "Application and approval process",
      "Rules on leave carryover",
    ],
  },
  {
    id: "attendance-policy",
    title: "Attendance & Punctuality Policy",
    category: "Workplace",
    version: "v1.2",
    status: "published",
    effectiveDate: "2026-11-18",
    nextReviewDate: "2027-11-18",
    documentLabel: "Attendance_Policy_v1.2.pdf",
    summary: "Work hours, timekeeping, and attendance rules.",
    keyProvisions: [
      "Standard work hours and shift schedules",
      "Timekeeping and time-in/time-out procedures",
      "Tardiness and absence reporting rules",
    ],
  },
  {
    id: "compensation-policy",
    title: "Compensation & Benefits Policy",
    category: "Compensation",
    version: "v1.1",
    status: "published",
    effectiveDate: "2026-11-15",
    nextReviewDate: "2027-11-15",
    documentLabel: "Compensation_Policy_v1.1.pdf",
    summary: "Salaries, incentives, and employee benefits.",
    keyProvisions: [
      "Salary structure and pay schedule",
      "Incentive and bonus eligibility",
      "Statutory and company-provided benefits",
    ],
  },
  {
    id: "travel-expense-policy",
    title: "Travel & Expense Policy",
    category: "Operations",
    version: "v1.4",
    status: "under-review",
    effectiveDate: "2026-11-10",
    nextReviewDate: "2026-12-20",
    documentLabel: "Travel_Expense_Policy_v1.4_DRAFT.pdf",
    summary: "Business travel, booking, and reimbursement guidelines.",
    keyProvisions: [
      "Business travel booking and approval process",
      "Allowable expense categories",
      "Reimbursement documentation requirements",
    ],
  },
  {
    id: "safety-policy",
    title: "Health, Safety & Security Policy",
    category: "Compliance",
    version: "v1.2",
    status: "published",
    effectiveDate: "2026-11-08",
    nextReviewDate: "2027-11-08",
    documentLabel: "Safety_Policy_v1.2.pdf",
    summary: "Workplace safety, employee well-being, and security protocols.",
    keyProvisions: [
      "Workplace safety and emergency procedures",
      "Employee well-being support channels",
      "Office and data security protocols",
    ],
  },
  // --- Temporary long-content rows for sticky-header / no-scroll QA — remove once verified ---
  {
    id: "data-privacy-information-security-qa",
    title: "Data Privacy, Information Security, and Acceptable Use of Company Systems Policy",
    category: "Compliance",
    version: "v1.0",
    status: "draft",
    effectiveDate: "2026-12-01",
    nextReviewDate: "2027-12-01",
    documentLabel: "Data_Privacy_Information_Security_Policy_v1.0_DRAFT.pdf",
    summary:
      "Establishes company-wide standards for handling personal and client data, securing company systems and accounts, and the acceptable use of email, cloud storage, and other digital tools, in line with the Data Privacy Act and MET's obligations to clients and partners.",
    keyProvisions: [
      "Classification and handling of personal and sensitive client data",
      "Password, device, and account security requirements",
      "Acceptable use of email, cloud storage, and messaging tools",
      "Data breach reporting and incident response procedure",
      "Retention and secure disposal of records containing personal data",
    ],
  },
  {
    id: "remote-hybrid-work-arrangement-qa",
    title: "Remote and Hybrid Work Arrangement Policy for Eligible Administrative and Support Roles",
    category: "Workplace",
    version: "v1.0",
    status: "under-review",
    effectiveDate: "2026-10-01",
    nextReviewDate: "2027-01-15",
    documentLabel: "Remote_Hybrid_Work_Arrangement_Policy_v1.0.pdf",
    summary:
      "Defines eligibility, scheduling, equipment, and performance-monitoring expectations for employees approved for remote or hybrid work arrangements, while maintaining consistent client service levels and team coordination across in-office and remote staff.",
    keyProvisions: [
      "Eligibility criteria and department head approval process",
      "Required work hours, availability, and core collaboration windows",
      "Company-issued equipment and home-office setup expectations",
      "Performance monitoring and regular check-in requirements",
    ],
  },
];

/**
 * Illustrative only — ties the app's existing synthetic employee
 * roster to the policy list above, to preview an acknowledgment view.
 * Not confirmed MET acknowledgment records.
 */
export interface PolicyAcknowledgment {
  id: string;
  employee: string;
  department: string;
  policyId: string;
  acknowledgedOn: string | null;
}

export const policyAcknowledgments: PolicyAcknowledgment[] = [
  { id: "ack-1", employee: "A. Reyes", department: "Sourcing & Events", policyId: "code-of-conduct", acknowledgedOn: "2026-11-29" },
  { id: "ack-2", employee: "M. Torres", department: "Corporate", policyId: "code-of-conduct", acknowledgedOn: "2026-11-30" },
  { id: "ack-3", employee: "R. Cruz", department: "Corporate", policyId: "code-of-conduct", acknowledgedOn: null },
  { id: "ack-4", employee: "J. Dela Cruz", department: "HR & Admin", policyId: "leave-policy", acknowledgedOn: "2026-11-21" },
  { id: "ack-5", employee: "E. Garcia", department: "HR & Admin", policyId: "leave-policy", acknowledgedOn: "2026-11-21" },
  { id: "ack-6", employee: "M. Santos", department: "Sourcing & Events", policyId: "attendance-policy", acknowledgedOn: "2026-11-19" },
  { id: "ack-7", employee: "C. Villanueva", department: "Services & Brand", policyId: "travel-expense-policy", acknowledgedOn: null },
];
