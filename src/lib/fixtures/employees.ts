/**
 * DEV FIXTURE — Employees.
 *
 * Synthetic placeholder data for the UI-only milestone (master brief
 * section 9, step 2). Only work-related fields are modeled here
 * (employee ID, position, department, work contact, employment type,
 * hire date, status, leave balance) — no salary, personal address, or
 * other sensitive HR data, consistent with master brief 7.3 ("protect
 * sensitive employee details") even at the fixture stage. This is a
 * personnel directory, not a login-account list — not every employee
 * here implies a system account (master brief 6).
 */

export type EmploymentType = "Regular" | "Probationary" | "Contractual";
export type EmployeeStatus = "active" | "on-leave" | "inactive";

export interface Employee {
  id: string;
  employeeId: string;
  name: string;
  position: string;
  department: string;
  employmentType: EmploymentType;
  hireDate: string;
  workEmail: string;
  workPhone: string;
  status: EmployeeStatus;
  leaveBalance: { vacation: number; sick: number; emergency: number };
}

export const employees: Employee[] = [
  {
    id: "reyes-a",
    employeeId: "MET-EMP-001",
    name: "A. Reyes",
    position: "Sourcing Specialist",
    department: "Sourcing & Events",
    employmentType: "Regular",
    hireDate: "2024-01-10",
    workEmail: "a.reyes@example-met.ph",
    workPhone: "+63 917 123 4567",
    status: "active",
    leaveBalance: { vacation: 10, sick: 5, emergency: 2 },
  },
  {
    id: "bautista-j",
    employeeId: "MET-EMP-002",
    name: "J. Bautista",
    position: "Procurement Officer",
    department: "Sourcing & Events",
    employmentType: "Regular",
    hireDate: "2024-02-05",
    workEmail: "j.bautista@example-met.ph",
    workPhone: "+63 917 234 5678",
    status: "active",
    leaveBalance: { vacation: 8, sick: 5, emergency: 2 },
  },
  {
    id: "torres-m",
    employeeId: "MET-EMP-003",
    name: "M. Torres",
    position: "Travel Consultant",
    department: "Corporate",
    employmentType: "Regular",
    hireDate: "2024-03-01",
    workEmail: "m.torres@example-met.ph",
    workPhone: "+63 917 345 6789",
    status: "active",
    leaveBalance: { vacation: 9, sick: 4, emergency: 2 },
  },
  {
    id: "cruz-r",
    employeeId: "MET-EMP-004",
    name: "R. Cruz",
    position: "Travel Coordinator",
    department: "Corporate",
    employmentType: "Probationary",
    hireDate: "2026-09-15",
    workEmail: "r.cruz@example-met.ph",
    workPhone: "+63 917 456 7890",
    status: "active",
    leaveBalance: { vacation: 0, sick: 0, emergency: 0 },
  },
  {
    id: "delacruz-j",
    employeeId: "MET-EMP-005",
    name: "J. Dela Cruz",
    position: "HR Assistant",
    department: "HR & Admin",
    employmentType: "Regular",
    hireDate: "2024-04-01",
    workEmail: "j.delacruz@example-met.ph",
    workPhone: "+63 917 567 8901",
    status: "active",
    leaveBalance: { vacation: 10, sick: 5, emergency: 2 },
  },
  {
    id: "garcia-e",
    employeeId: "MET-EMP-006",
    name: "E. Garcia",
    position: "Head of HR and Admin",
    department: "HR & Admin",
    employmentType: "Regular",
    hireDate: "2021-06-01",
    workEmail: "e.garcia@example-met.ph",
    workPhone: "+63 917 678 9012",
    status: "active",
    leaveBalance: { vacation: 12, sick: 6, emergency: 3 },
  },
  {
    id: "decena-b",
    employeeId: "MET-EMP-007",
    name: "B. Decena",
    position: "Finance Manager",
    department: "Finance",
    employmentType: "Regular",
    hireDate: "2021-08-15",
    workEmail: "b.decena@example-met.ph",
    workPhone: "+63 917 789 0123",
    status: "on-leave",
    leaveBalance: { vacation: 2, sick: 3, emergency: 1 },
  },
  {
    id: "santos-m",
    employeeId: "MET-EMP-008",
    name: "M. Santos",
    position: "Booking & Ticketing Supervisor",
    department: "Sourcing & Events",
    employmentType: "Regular",
    hireDate: "2022-11-01",
    workEmail: "m.santos@example-met.ph",
    workPhone: "+63 917 890 1234",
    status: "active",
    leaveBalance: { vacation: 7, sick: 4, emergency: 1 },
  },
  {
    id: "villanueva-c",
    employeeId: "MET-EMP-009",
    name: "C. Villanueva",
    position: "Marketing Associate",
    department: "Services & Brand",
    employmentType: "Contractual",
    hireDate: "2026-01-20",
    workEmail: "c.villanueva@example-met.ph",
    workPhone: "+63 917 901 2345",
    status: "active",
    leaveBalance: { vacation: 3, sick: 2, emergency: 1 },
  },
  {
    id: "easel-a",
    employeeId: "MET-EMP-010",
    name: "A. Easel",
    position: "Quality and Compliance Officer",
    department: "Compliance",
    employmentType: "Regular",
    hireDate: "2023-05-10",
    workEmail: "a.easel@example-met.ph",
    workPhone: "+63 917 012 3456",
    status: "inactive",
    leaveBalance: { vacation: 0, sick: 0, emergency: 0 },
  },
];
