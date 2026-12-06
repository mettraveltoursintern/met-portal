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
  position: string;
  department: string;
  date: string;
  timeIn: string;
  timeOut: string;
  totalHours: string;
  status: "present" | "late" | "absent";
}

export const attendanceLogDate = "2026-12-04";

export const attendanceLogs: AttendanceLog[] = [
  { id: "al-1", employee: "A. Reyes", position: "Sourcing Specialist", department: "Sourcing & Events", date: attendanceLogDate, timeIn: "8:01 AM", timeOut: "5:04 PM", totalHours: "9h 3m", status: "present" },
  { id: "al-2", employee: "J. Bautista", position: "Procurement Officer", department: "Sourcing & Events", date: attendanceLogDate, timeIn: "8:07 AM", timeOut: "5:02 PM", totalHours: "8h 55m", status: "present" },
  { id: "al-3", employee: "M. Torres", position: "Travel Consultant", department: "Corporate", date: attendanceLogDate, timeIn: "8:00 AM", timeOut: "5:00 PM", totalHours: "9h 0m", status: "present" },
  { id: "al-4", employee: "R. Cruz", position: "Travel Coordinator", department: "Corporate", date: attendanceLogDate, timeIn: "8:15 AM", timeOut: "5:06 PM", totalHours: "8h 51m", status: "late" },
  { id: "al-5", employee: "J. Dela Cruz", position: "HR Assistant", department: "HR & Admin", date: attendanceLogDate, timeIn: "—", timeOut: "—", totalHours: "—", status: "absent" },
  { id: "al-6", employee: "E. Garcia", position: "Head of HR and Admin", department: "HR & Admin", date: attendanceLogDate, timeIn: "7:58 AM", timeOut: "5:10 PM", totalHours: "9h 12m", status: "present" },
  { id: "al-7", employee: "M. Santos", position: "Booking & Ticketing Supervisor", department: "Sourcing & Events", date: attendanceLogDate, timeIn: "8:20 AM", timeOut: "5:01 PM", totalHours: "8h 41m", status: "late" },
  { id: "al-8", employee: "C. Villanueva", position: "Marketing Associate", department: "Services & Brand", date: attendanceLogDate, timeIn: "8:03 AM", timeOut: "5:05 PM", totalHours: "9h 2m", status: "present" },
];

/**
 * Monthly attendance summary (illustrative aggregate figures for the
 * donut chart) — a separate, coarser figure from the per-day log
 * above, not derived from it. No statutory workday calculation.
 */
export const monthlyAttendanceSummary = {
  present: 1071,
  late: 22,
  absent: 13,
  totalWorkdays: 1106,
};

export const myLeaveBalance = { vacation: 10, sick: 5, emergency: 2 };
