/**
 * DEV FIXTURE — Forms & Requests.
 *
 * Synthetic placeholder data (master brief section 9, step 2).
 * Workflow stages, approval routing, and self-approval rules are not
 * confirmed with MET — no real submit/approve action is wired up.
 */

export interface FormTemplate {
  id: string;
  title: string;
  category: string;
  description: string;
}

export const formTemplates: FormTemplate[] = [
  { id: "leave-request", title: "Leave Request Form", category: "HR", description: "Apply for vacation, sick, emergency, or other types of leave." },
  { id: "travel-authorization", title: "Travel Authorization Form", category: "Travel", description: "Request approval for business travel and related expenses." },
  { id: "reimbursement", title: "Reimbursement Form", category: "Finance", description: "Request reimbursement for approved business expenses." },
  { id: "asset-request", title: "Asset Request Form", category: "IT / Admin", description: "Request company equipment, software, or other work resources." },
  { id: "training-request", title: "Training Request Form", category: "HR", description: "Request to attend training, workshops, or professional development." },
  { id: "petty-cash", title: "Petty Cash Request Form", category: "Finance", description: "Request or liquidate petty cash for operational expenses." },
  { id: "purchase-request", title: "Purchase Request Form", category: "Procurement", description: "Request purchase of office supplies or equipment." },
  { id: "overtime-request", title: "Overtime / Official Business Form", category: "HR", description: "File overtime hours or official business time outside the office." },
];

export type RequestStatus = "pending" | "approved" | "rejected";

export interface MyRequest {
  id: string;
  type: string;
  targetDate: string;
  amount: number | null;
  status: RequestStatus;
}

export const myRequests: MyRequest[] = [
  { id: "req-1", type: "Leave Request", targetDate: "2026-12-10", amount: null, status: "pending" },
  { id: "req-2", type: "Reimbursement", targetDate: "2026-12-01", amount: 3450, status: "approved" },
  { id: "req-3", type: "Asset Request", targetDate: "2026-11-28", amount: null, status: "rejected" },
];

export interface ApprovalRequest {
  id: string;
  reference: string;
  type: string;
  submitter: string;
  department: string;
  amount: number | null;
  targetDate: string;
}

export const pendingApprovals: ApprovalRequest[] = [
  { id: "app-1", reference: "REQ-2026-0412", type: "Reimbursement", submitter: "J. Bautista", department: "Sourcing & Events", amount: 2100, targetDate: "2026-12-08" },
  { id: "app-2", reference: "REQ-2026-0413", type: "Travel Authorization", submitter: "M. Torres", department: "Corporate", amount: 18000, targetDate: "2026-12-12" },
  { id: "app-3", reference: "REQ-2026-0414", type: "Leave Request", submitter: "C. Villanueva", department: "Services & Brand", amount: null, targetDate: "2026-12-05" },
];
