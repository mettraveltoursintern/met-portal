"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import {
  leaveRequests,
  attendanceLogs,
  myLeaveBalance,
  type LeaveStatus,
} from "@/lib/fixtures/attendance";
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

type Tab = "requests" | "attendance";

export default function AttendancePage() {
  const [tab, setTab] = useState<Tab>("requests");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | LeaveStatus>("all");

  const filteredRequests = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leaveRequests
      .filter((r) => status === "all" || r.status === status)
      .filter((r) => q === "" || r.employee.toLowerCase().includes(q));
  }, [query, status]);

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return attendanceLogs.filter((a) => q === "" || a.employee.toLowerCase().includes(q));
  }, [query]);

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
        <button type="button" className={styles.primaryBtn} title="Not implemented yet">
          + New Leave Request
        </button>
      </div>

      <div className={styles.balanceStrip}>
        <span>
          <strong>{myLeaveBalance.vacation}</strong> Vacation
        </span>
        <span>
          <strong>{myLeaveBalance.sick}</strong> Sick
        </span>
        <span>
          <strong>{myLeaveBalance.emergency}</strong> Emergency
        </span>
        <span className={styles.balanceNote}>Your leave balance (2026)</span>
      </div>

      <div className={styles.tabs} role="tablist">
        <button
          type="button"
          className={`${styles.tab} ${tab === "requests" ? styles.isActive : ""}`}
          onClick={() => setTab("requests")}
        >
          Leave Requests
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "attendance" ? styles.isActive : ""}`}
          onClick={() => setTab("attendance")}
        >
          Attendance Log
        </button>
      </div>

      <div className={styles.toolbar}>
        <SearchInput value={query} onChange={setQuery} placeholder="Search employee…" />
        {tab === "requests" && (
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
        )}
      </div>

      {tab === "requests" ? (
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
                </tr>
              ))}
            </tbody>
          </table>
          {filteredRequests.length === 0 && (
            <p className={styles.empty}>No leave requests match your filters.</p>
          )}
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Date</th>
                <th>Time In</th>
                <th>Time Out</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((a) => (
                <tr key={a.id}>
                  <td className={styles.strong}>{a.employee}</td>
                  <td className={styles.muted}>
                    {new Date(a.date).toLocaleDateString("en-PH", { month: "short", day: "numeric" })}
                  </td>
                  <td className={styles.muted}>{a.timeIn}</td>
                  <td className={styles.muted}>{a.timeOut}</td>
                  <td>
                    <Badge
                      tone={
                        a.status === "present"
                          ? "success"
                          : a.status === "late"
                            ? "attention"
                            : "attention"
                      }
                    >
                      {a.status === "present" ? "Present" : a.status === "late" ? "Late" : "Absent"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredLogs.length === 0 && (
            <p className={styles.empty}>No attendance records match your search.</p>
          )}
        </div>
      )}
    </div>
  );
}
