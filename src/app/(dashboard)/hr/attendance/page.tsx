"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  LayoutGrid,
  Plane,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { DonutChart } from "@/components/data/DonutChart";
import {
  leaveRequests,
  attendanceLogs,
  attendanceLogDate,
  monthlyAttendanceSummary,
  type LeaveStatus,
} from "@/lib/fixtures/attendance";
import { employees } from "@/lib/fixtures/employees";
import styles from "./page.module.css";

const statusTone: Record<LeaveStatus, "success" | "attention" | "neutral"> = {
  approved: "success",
  pending: "attention",
  rejected: "neutral",
};

const statusLabel: Record<LeaveStatus, string> = {
  approved: "Approved",
  pending: "Pending",
  rejected: "Rejected",
};

const attendanceStatusTone: Record<"present" | "late" | "absent", "success" | "attention"> = {
  present: "success",
  late: "attention",
  absent: "attention",
};

const attendanceStatusLabel: Record<"present" | "late" | "absent", string> = {
  present: "Present",
  late: "Late",
  absent: "Absent",
};

function formatDateShort(iso: string) {
  return new Date(iso).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

function greetingFor(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

// Placeholder for the signed-in user — matches the "JD" avatar in the
// topbar (master brief: no auth/backend yet in this UI-only milestone).
const currentUserName = "J. Dela Cruz";

type Tab = "overview" | "attendance" | "requests" | "balances" | "reports";

export default function AttendancePage() {
  const [tab, setTab] = useState<Tab>("overview");
  // Starts null — reading the clock must happen client-side (in an
  // effect), not during prerender, since this page can be statically
  // exported.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- first paint of the clock, not a cascading update
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(interval);
  }, []);

  const [attQuery, setAttQuery] = useState("");
  const [attDepartment, setAttDepartment] = useState("all");

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | LeaveStatus>("all");

  const [balanceQuery, setBalanceQuery] = useState("");
  const [showPendingLeave, setShowPendingLeave] = useState(true);

  const attendanceDepartments = useMemo(
    () => Array.from(new Set(attendanceLogs.map((a) => a.department))).sort(),
    [],
  );

  const filteredLogs = useMemo(() => {
    const q = attQuery.trim().toLowerCase();
    return attendanceLogs
      .filter((a) => attDepartment === "all" || a.department === attDepartment)
      .filter((a) => q === "" || a.employee.toLowerCase().includes(q));
  }, [attQuery, attDepartment]);

  const filteredRequests = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leaveRequests
      .filter((r) => status === "all" || r.status === status)
      .filter((r) => q === "" || r.employee.toLowerCase().includes(q));
  }, [query, status]);

  const filteredBalances = useMemo(() => {
    const q = balanceQuery.trim().toLowerCase();
    return employees.filter(
      (e) => q === "" || e.name.toLowerCase().includes(q) || e.department.toLowerCase().includes(q),
    );
  }, [balanceQuery]);

  const pendingRequests = useMemo(
    () => leaveRequests.filter((r) => r.status === "pending"),
    [],
  );

  const todaySnapshot = useMemo(() => {
    const counts = { present: 0, late: 0, absent: 0 };
    for (const log of attendanceLogs) counts[log.status] += 1;
    return counts;
  }, []);

  const departmentReport = useMemo(() => {
    const byDept = new Map<string, { present: number; late: number; absent: number }>();
    for (const log of attendanceLogs) {
      const entry = byDept.get(log.department) ?? { present: 0, late: 0, absent: 0 };
      entry[log.status] += 1;
      byDept.set(log.department, entry);
    }
    return Array.from(byDept.entries()).map(([department, counts]) => ({ department, ...counts }));
  }, []);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Leave &amp; Attendance</h1>
          <p className={styles.description}>
            Track employee attendance, manage leave requests, and monitor time-off balances.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryBtn} title="Not implemented yet">
            Export
          </button>
          <button type="button" className={styles.primaryBtn} title="Not implemented yet">
            + New Leave Request
          </button>
        </div>
      </div>

      {now && (
        <div className={styles.greeting}>
          <h2 className={styles.greetingText}>
            {greetingFor(now.getHours())}, {currentUserName}
          </h2>
          <p className={styles.greetingDate}>
            Today is{" "}
            {now.toLocaleDateString("en-PH", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
      )}

      <div className={styles.tabs} role="tablist">
        <button
          type="button"
          className={`${styles.tab} ${tab === "overview" ? styles.isActive : ""}`}
          onClick={() => setTab("overview")}
        >
          <LayoutGrid size={15} aria-hidden="true" /> Overview
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "attendance" ? styles.isActive : ""}`}
          onClick={() => setTab("attendance")}
        >
          <Calendar size={15} aria-hidden="true" /> Attendance
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "requests" ? styles.isActive : ""}`}
          onClick={() => setTab("requests")}
        >
          <Plane size={15} aria-hidden="true" /> Leave Requests
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "balances" ? styles.isActive : ""}`}
          onClick={() => setTab("balances")}
        >
          <Layers size={15} aria-hidden="true" /> Leave Balances
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "reports" ? styles.isActive : ""}`}
          onClick={() => setTab("reports")}
        >
          <BarChart3 size={15} aria-hidden="true" /> Attendance Reports
        </button>
      </div>

      {tab === "overview" && (
        <div className={styles.attendanceGrid}>
          <div className={styles.topRow}>
            <div className={styles.chartCard}>
              <h2 className={styles.cardTitle}>
                <span className={`${styles.titleIcon} ${styles.titleIconTeal}`} aria-hidden="true">
                  <Calendar size={15} />
                </span>
                Monthly Attendance
              </h2>
              <div className={styles.chartInner}>
                <DonutChart
                  size={150}
                  centerLabel="Attendance"
                  centerValue={`${Math.round(
                    (monthlyAttendanceSummary.present / monthlyAttendanceSummary.totalWorkdays) * 100,
                  )}%`}
                  segments={[
                    { label: "Present", value: monthlyAttendanceSummary.present, color: "var(--brand-aqua-teal)" },
                    { label: "Late", value: monthlyAttendanceSummary.late, color: "var(--brand)" },
                    { label: "Absent", value: monthlyAttendanceSummary.absent, color: "var(--brand-action)" },
                  ]}
                />
              </div>
              <div className={styles.chartTotal}>
                <span>Total Workdays</span>
                <strong>{monthlyAttendanceSummary.totalWorkdays.toLocaleString("en-PH")}</strong>
              </div>
            </div>

            <div className={styles.snapshotCard}>
              <h2 className={styles.cardTitle}>
                <span className={`${styles.titleIcon} ${styles.titleIconPink}`} aria-hidden="true">
                  <CheckCircle2 size={15} />
                </span>
                Today&apos;s Snapshot ({formatDateShort(attendanceLogDate)})
              </h2>
              <div className={styles.snapshotStats}>
                <div className={styles.snapshotStat}>
                  <span className={`${styles.snapshotValue} ${styles.snapshotPresent}`}>
                    {todaySnapshot.present}
                  </span>
                  <span className={styles.snapshotLabel}>Present</span>
                </div>
                <div className={styles.snapshotStat}>
                  <span className={`${styles.snapshotValue} ${styles.snapshotLate}`}>
                    {todaySnapshot.late}
                  </span>
                  <span className={styles.snapshotLabel}>Late</span>
                </div>
                <div className={styles.snapshotStat}>
                  <span className={`${styles.snapshotValue} ${styles.snapshotAbsent}`}>
                    {todaySnapshot.absent}
                  </span>
                  <span className={styles.snapshotLabel}>Absent</span>
                </div>
              </div>
              <div className={styles.chartTotal}>
                <span>Employees Logged</span>
                <strong>{attendanceLogs.length}</strong>
              </div>
            </div>
          </div>

          <div className={styles.pendingCard}>
            <button
              type="button"
              className={styles.pendingHeader}
              onClick={() => setShowPendingLeave((v) => !v)}
              aria-expanded={showPendingLeave}
            >
              <span>
                Pending Leave Requests{" "}
                <Badge tone="attention">{`${pendingRequests.length}`}</Badge>
              </span>
              {showPendingLeave ? (
                <ChevronUp size={16} aria-hidden="true" />
              ) : (
                <ChevronDown size={16} aria-hidden="true" />
              )}
            </button>
            {showPendingLeave && (
              <ul className={styles.pendingList}>
                {pendingRequests.map((r) => (
                  <li key={r.id}>
                    <span className={styles.pendingDesc}>
                      {r.employee} — {r.type}
                    </span>
                    <span className={styles.pendingMeta}>{r.department}</span>
                    <span className={styles.pendingAmount}>
                      {formatDateShort(r.startDate)}
                      {r.startDate !== r.endDate && ` – ${formatDateShort(r.endDate)}`}
                    </span>
                  </li>
                ))}
                {pendingRequests.length === 0 && (
                  <p className={styles.empty}>No pending leave requests.</p>
                )}
              </ul>
            )}
          </div>
        </div>
      )}

      {tab === "attendance" && (
        <>
          <div className={styles.toolbar}>
            <SearchInput value={attQuery} onChange={setAttQuery} placeholder="Search employee…" />
            <FilterSelect
              value={attDepartment}
              onChange={setAttDepartment}
              label="Filter by department"
            >
              <option value="all">All Departments</option>
              {attendanceDepartments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </FilterSelect>
          </div>

          <div className={styles.logCardFull}>
            <h2 className={styles.cardTitle}>Recent Attendance ({formatDateShort(attendanceLogDate)})</h2>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Department</th>
                    <th>Time In</th>
                    <th>Time Out</th>
                    <th>Total Hours</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <div className={styles.nameCell}>
                          <span className={styles.avatar} aria-hidden="true">
                            {a.employee.charAt(0)}
                          </span>
                          <span>
                            <span className={styles.name}>{a.employee}</span>
                            <span className={styles.position}>{a.position}</span>
                          </span>
                        </div>
                      </td>
                      <td>
                        <Badge>{a.department}</Badge>
                      </td>
                      <td className={styles.muted}>{a.timeIn}</td>
                      <td className={styles.muted}>{a.timeOut}</td>
                      <td className={styles.muted}>{a.totalHours}</td>
                      <td>
                        <Badge tone={attendanceStatusTone[a.status]}>
                          {attendanceStatusLabel[a.status]}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredLogs.length === 0 && (
                <p className={styles.empty}>No attendance records match your filters.</p>
              )}
            </div>
          </div>
        </>
      )}

      {tab === "requests" && (
        <>
          <div className={styles.toolbar}>
            <SearchInput value={query} onChange={setQuery} placeholder="Search employee…" />
            <FilterSelect
              value={status}
              onChange={(v) => setStatus(v as typeof status)}
              label="Filter by status"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </FilterSelect>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Type</th>
                  <th>Dates</th>
                  <th>Days</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((r) => (
                  <tr key={r.id}>
                    <td className={styles.strong}>{r.employee}</td>
                    <td>
                      <Badge>{r.department}</Badge>
                    </td>
                    <td className={styles.muted}>{r.type}</td>
                    <td className={styles.muted}>
                      {new Date(r.startDate).toLocaleDateString("en-PH", { month: "short", day: "numeric" })}
                      {r.startDate !== r.endDate &&
                        ` – ${new Date(r.endDate).toLocaleDateString("en-PH", { month: "short", day: "numeric" })}`}
                    </td>
                    <td className={styles.muted}>{r.days}</td>
                    <td>
                      <Badge tone={statusTone[r.status]}>{statusLabel[r.status]}</Badge>
                    </td>
                    <td>
                      {r.status === "pending" && (
                        <div className={styles.approvalActions}>
                          <button
                            type="button"
                            className={styles.approveBtn}
                            title="Not implemented yet"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className={styles.rejectBtn}
                            title="Not implemented yet"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredRequests.length === 0 && (
              <p className={styles.empty}>No leave requests match your filters.</p>
            )}
          </div>
        </>
      )}

      {tab === "balances" && (
        <>
          <div className={styles.toolbar}>
            <SearchInput
              value={balanceQuery}
              onChange={setBalanceQuery}
              placeholder="Search employee or department…"
            />
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Vacation</th>
                  <th>Sick</th>
                  <th>Emergency</th>
                </tr>
              </thead>
              <tbody>
                {filteredBalances.map((e) => (
                  <tr key={e.id}>
                    <td className={styles.strong}>{e.name}</td>
                    <td>
                      <Badge>{e.department}</Badge>
                    </td>
                    <td className={styles.muted}>{e.leaveBalance.vacation}</td>
                    <td className={styles.muted}>{e.leaveBalance.sick}</td>
                    <td className={styles.muted}>{e.leaveBalance.emergency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredBalances.length === 0 && (
              <p className={styles.empty}>No employees match your search.</p>
            )}
          </div>
        </>
      )}

      {tab === "reports" && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Department</th>
                <th>Present</th>
                <th>Late</th>
                <th>Absent</th>
              </tr>
            </thead>
            <tbody>
              {departmentReport.map((row) => (
                <tr key={row.department}>
                  <td className={styles.strong}>{row.department}</td>
                  <td className={styles.muted}>{row.present}</td>
                  <td className={styles.muted}>{row.late}</td>
                  <td className={styles.muted}>{row.absent}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={styles.reportNote}>
            Based on the {formatDateShort(attendanceLogDate)} attendance log shown in the
            Attendance tab — not a full monthly breakdown.
          </p>
        </div>
      )}
    </div>
  );
}
