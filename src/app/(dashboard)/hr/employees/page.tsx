"use client";

import { Fragment, useMemo, useState } from "react";
import { Users, CheckCircle2, Clock, UserX, Search, ChevronDown, Mail, Phone } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { MetricCard } from "@/components/data/MetricCard";
import { Badge } from "@/components/ui/Badge";
import { employees, type EmployeeStatus } from "@/lib/fixtures/employees";
import styles from "./page.module.css";

const statusLabel: Record<EmployeeStatus, string> = {
  active: "Active",
  "on-leave": "On Leave",
  inactive: "Inactive",
};

const statusTone: Record<EmployeeStatus, "success" | "attention" | "neutral"> = {
  active: "success",
  "on-leave": "attention",
  inactive: "neutral",
};

export default function EmployeesPage() {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [employmentType, setEmploymentType] = useState("all");
  const [status, setStatus] = useState<"all" | EmployeeStatus>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const departments = useMemo(
    () => Array.from(new Set(employees.map((e) => e.department))).sort(),
    [],
  );
  const employmentTypes = useMemo(
    () => Array.from(new Set(employees.map((e) => e.employmentType))).sort(),
    [],
  );

  const totals = useMemo(
    () => ({
      total: employees.length,
      active: employees.filter((e) => e.status === "active").length,
      onLeave: employees.filter((e) => e.status === "on-leave").length,
      inactive: employees.filter((e) => e.status === "inactive").length,
    }),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return employees
      .filter((e) => department === "all" || e.department === department)
      .filter((e) => employmentType === "all" || e.employmentType === employmentType)
      .filter((e) => status === "all" || e.status === status)
      .filter(
        (e) =>
          q === "" ||
          e.name.toLowerCase().includes(q) ||
          e.position.toLowerCase().includes(q) ||
          e.employeeId.toLowerCase().includes(q),
      );
  }, [query, department, employmentType, status]);

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Employees</h1>
          <p className={styles.description}>
            Manage employee records, roles, departments, and employment information.
          </p>
        </div>
        <button type="button" className={styles.primaryBtn} title="Not implemented yet">
          + Add Employee
        </button>
      </div>

      <div className={styles.metrics}>
        <MetricCard icon={Users} value={totals.total} label="Total Employees" />
        <MetricCard icon={CheckCircle2} value={totals.active} label="Active" tone="success" />
        <MetricCard icon={Clock} value={totals.onLeave} label="On Leave" tone="attention" />
        <MetricCard icon={UserX} value={totals.inactive} label="Inactive" />
      </div>

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={15} aria-hidden="true" />
          <input
            type="text"
            placeholder="Search employees…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className={styles.select}
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
        >
          <option value="all">All Departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select
          className={styles.select}
          value={employmentType}
          onChange={(e) => setEmploymentType(e.target.value)}
        >
          <option value="all">All Employment Types</option>
          {employmentTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          className={styles.select}
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
        >
          <option value="all">All Statuses</option>
          {Object.entries(statusLabel).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Position</th>
              <th>Department</th>
              <th>Employment Type</th>
              <th>Hire Date</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((emp) => {
              const isExpanded = expandedId === emp.id;
              return (
                <Fragment key={emp.id}>
                  <tr
                    className={styles.row}
                    onClick={() => setExpandedId(isExpanded ? null : emp.id)}
                  >
                    <td>
                      <div className={styles.nameCell}>
                        <span className={styles.avatar} aria-hidden="true">
                          {emp.name.charAt(0)}
                        </span>
                        <span>
                          <span className={styles.name}>{emp.name}</span>
                          <span className={styles.employeeId}>{emp.employeeId}</span>
                        </span>
                      </div>
                    </td>
                    <td className={styles.muted}>{emp.position}</td>
                    <td>
                      <Badge>{emp.department}</Badge>
                    </td>
                    <td className={styles.muted}>{emp.employmentType}</td>
                    <td className={styles.muted}>
                      {new Date(emp.hireDate).toLocaleDateString("en-PH", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td>
                      <Badge tone={statusTone[emp.status]}>{statusLabel[emp.status]}</Badge>
                    </td>
                    <td>
                      <ChevronDown
                        size={16}
                        className={`${styles.chevron} ${isExpanded ? styles.chevronOpen : ""}`}
                        aria-hidden="true"
                      />
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr className={styles.detailRow}>
                      <td colSpan={7}>
                        <div className={styles.detail}>
                          <div className={styles.detailContacts}>
                            <span>
                              <Mail size={13} aria-hidden="true" /> {emp.workEmail}
                            </span>
                            <span>
                              <Phone size={13} aria-hidden="true" /> {emp.workPhone}
                            </span>
                          </div>
                          <div className={styles.leaveBalance}>
                            <span>
                              <strong>{emp.leaveBalance.vacation}</strong> Vacation
                            </span>
                            <span>
                              <strong>{emp.leaveBalance.sick}</strong> Sick
                            </span>
                            <span>
                              <strong>{emp.leaveBalance.emergency}</strong> Emergency
                            </span>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p className={styles.empty}>No employees match your filters.</p>
        )}
      </div>
    </div>
  );
}
