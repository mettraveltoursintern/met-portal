/**
 * DEV FIXTURE — Leave & Attendance.
 *
 * Synthetic placeholder data for the UI-only milestone (master brief
 * section 9, step 2). Shift/holiday/entitlement/overtime rules are
 * not confirmed with MET — no statutory calculation is implemented.
 */

export type LeaveType = "Vacation" | "Sick" | "Emergency" | "Official Business";
export type LeaveStatus = "pending" | "approved" | "rejected";

export interface LeaveRequest {
  id: string;
  employee: string;
  department: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  status: LeaveStatus;
}

export const leaveRequests: LeaveRequest[] = [
  { id: "lr-1", employee: "A. Reyes", department: "Sourcing & Events", type: "Vacation", startDate: "2026-12-10", endDate: "2026-12-12", days: 3, status: "pending" },
  { id: "lr-2", employee: "M. Torres", department: "Corporate", type: "Sick", startDate: "2026-12-03", endDate: "2026-12-03", days: 1, status: "approved" },
  { id: "lr-3", employee: "R. Cruz", department: "Corporate", type: "Vacation", startDate: "2026-12-15", endDate: "2026-12-16", days: 2, status: "pending" },
  { id: "lr-4", employee: "B. Decena", department: "Finance", type: "Emergency", startDate: "2026-11-28", endDate: "2026-11-29", days: 2, status: "approved" },
  { id: "lr-5", employee: "C. Villanueva", department: "Services & Brand", type: "Official Business", startDate: "2026-12-05", endDate: "2026-12-05", days: 1, status: "rejected" },
  { id: "lr-6", employee: "J. Bautista", department: "Sourcing & Events", type: "Vacation", startDate: "2026-12-20", endDate: "2026-12-24", days: 5, status: "pending" },
];

export interface AttendanceLog {
  id: string;
  employee: string;
  date: string;
  timeIn: string;
  timeOut: string;
  status: "present" | "late" | "absent";
}

export const attendanceLogs: AttendanceLog[] = [
  { id: "al-1", employee: "A. Reyes", date: "2026-12-04", timeIn: "8:01 AM", timeOut: "5:04 PM", status: "present" },
  { id: "al-2", employee: "J. Bautista", date: "2026-12-04", timeIn: "8:07 AM", timeOut: "5:02 PM", status: "present" },
  { id: "al-3", employee: "M. Torres", date: "2026-12-04", timeIn: "8:00 AM", timeOut: "5:00 PM", status: "present" },
  { id: "al-4", employee: "R. Cruz", date: "2026-12-04", timeIn: "8:15 AM", timeOut: "5:06 PM", status: "late" },
  { id: "al-5", employee: "J. Dela Cruz", date: "2026-12-04", timeIn: "—", timeOut: "—", status: "absent" },
];

export const myLeaveBalance = { vacation: 10, sick: 5, emergency: 2 };
