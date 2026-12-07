"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, LayoutGrid, List, Mail, Phone, X } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { employees, type EmployeeStatus } from "@/lib/fixtures/employees";
import styles from "./page.module.css";

const PAGE_SIZE = 5;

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

type QuickFilter = "all" | EmployeeStatus;

const quickFilters: { id: QuickFilter; label: string }[] = [
  { id: "all", label: "All Employees" },
  { id: "active", label: "Active" },
  { id: "on-leave", label: "On Leave" },
  { id: "inactive", label: "Inactive" },
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

type ViewMode = "table" | "tile";

export default function EmployeesPage() {
  const [view, setView] = useState<ViewMode>("table");
  const [quickFilter, setQuickFilter] = useState<QuickFilter>("all");
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [employmentType, setEmploymentType] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const departments = useMemo(
    () => Array.from(new Set(employees.map((e) => e.department))).sort(),
    [],
  );
  const employmentTypes = useMemo(
    () => Array.from(new Set(employees.map((e) => e.employmentType))).sort(),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return employees
      .filter((e) => quickFilter === "all" || e.status === quickFilter)
      .filter((e) => department === "all" || e.department === department)
      .filter((e) => employmentType === "all" || e.employmentType === employmentType)
      .filter(
        (e) =>
          q === "" ||
          e.name.toLowerCase().includes(q) ||
          e.position.toLowerCase().includes(q) ||
          e.employeeId.toLowerCase().includes(q),
      );
  }, [query, department, employmentType, quickFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(pageStart, pageStart + PAGE_SIZE);

  const selected = employees.find((e) => e.id === selectedId) ?? null;

  function updateFilter<T>(setter: (v: T) => void, value: T) {
    setter(value);
    setPage(1);
  }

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
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryBtn} title="Not implemented yet">
            Export
          </button>
          <button type="button" className={styles.primaryBtn} title="Not implemented yet">
            + Add Employee
          </button>
        </div>
      </div>

      <div className={styles.tabs} role="tablist">
        {quickFilters.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`${styles.tab} ${quickFilter === f.id ? styles.isActive : ""}`}
            onClick={() => updateFilter(setQuickFilter, f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className={styles.toolbar}>
        <SearchInput
          value={query}
          onChange={(v) => updateFilter(setQuery, v)}
          placeholder="Search employees…"
        />
        <FilterSelect
          value={department}
          onChange={(v) => updateFilter(setDepartment, v)}
          label="Filter by department"
        >
          <option value="all">All Departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          value={employmentType}
          onChange={(v) => updateFilter(setEmploymentType, v)}
          label="Filter by employment type"
        >
          <option value="all">All Employment Types</option>
          {employmentTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </FilterSelect>
        <div className={styles.viewToggle} role="group" aria-label="Switch view">
          <button
            type="button"
            className={`${styles.viewBtn} ${view === "table" ? styles.viewBtnActive : ""}`}
            onClick={() => setView("table")}
            aria-label="Table view"
            aria-pressed={view === "table"}
          >
            <List size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${styles.viewBtn} ${view === "tile" ? styles.viewBtnActive : ""}`}
            onClick={() => setView("tile")}
            aria-label="Tile view"
            aria-pressed={view === "tile"}
          >
            <LayoutGrid size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.main}>
          {view === "table" ? (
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
                  </tr>
                </thead>
                <tbody>
                  {visible.map((emp) => (
                    <tr
                      key={emp.id}
                      className={`${styles.row} ${selectedId === emp.id ? styles.rowSelected : ""}`}
                      onClick={() => setSelectedId(emp.id)}
                    >
                      <td>
                        <div className={styles.nameCell}>
                          <span className={styles.avatar} aria-hidden="true">
                            {emp.name.charAt(0)}
                          </span>
                          <span>
                            <span className={styles.name}>{emp.name}</span>
                            <span className={styles.workEmail}>{emp.workEmail}</span>
                          </span>
                        </div>
                      </td>
                      <td className={styles.muted}>{emp.position}</td>
                      <td>
                        <Badge>{emp.department}</Badge>
                      </td>
                      <td className={styles.muted}>{emp.employmentType}</td>
                      <td className={styles.muted}>{formatDate(emp.hireDate)}</td>
                      <td>
                        <Badge tone={statusTone[emp.status]}>{statusLabel[emp.status]}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filtered.length === 0 && (
                <p className={styles.empty}>No employees match your filters.</p>
              )}
            </div>
          ) : (
            <div className={styles.cardGrid}>
              {visible.map((emp) => (
                <article
                  key={emp.id}
                  className={`${styles.card} ${selectedId === emp.id ? styles.cardSelected : ""}`}
                  onClick={() => setSelectedId(emp.id)}
                >
                  <span className={styles.cardAvatar} aria-hidden="true">
                    {emp.name.charAt(0)}
                  </span>
                  <div className={styles.cardName}>{emp.name}</div>
                  <div className={styles.cardPosition}>{emp.position}</div>
                  <div className={styles.cardBadgeRow}>
                    <Badge>{emp.department}</Badge>
                    <Badge tone={statusTone[emp.status]}>{statusLabel[emp.status]}</Badge>
                  </div>
                  <div className={styles.cardMeta}>
                    <span>{emp.employmentType}</span>
                    <span>Hired {formatDate(emp.hireDate)}</span>
                  </div>
                </article>
              ))}
              {filtered.length === 0 && (
                <p className={styles.empty}>No employees match your filters.</p>
              )}
            </div>
          )}

          {filtered.length > 0 && (
            <div className={styles.pagination}>
              <span className={styles.paginationSummary}>
                Showing {pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length} employees
              </span>
              <div className={styles.pageControls}>
                <button
                  type="button"
                  className={styles.pageBtn}
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                </button>
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`${styles.pageBtn} ${n === currentPage ? styles.pageBtnActive : ""}`}
                    onClick={() => setPage(n)}
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  className={styles.pageBtn}
                  disabled={currentPage === pageCount}
                  onClick={() => setPage(currentPage + 1)}
                  aria-label="Next page"
                >
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>

        {selected && (
          <aside className={styles.panel}>
            <button
              type="button"
              className={styles.panelClose}
              onClick={() => setSelectedId(null)}
              aria-label="Close panel"
            >
              <X size={16} aria-hidden="true" />
            </button>

            <div className={styles.panelHead}>
              <span className={styles.panelAvatar} aria-hidden="true">
                {selected.name.charAt(0)}
              </span>
              <div className={styles.panelName}>{selected.name}</div>
              <div className={styles.panelPosition}>{selected.position}</div>
              <Badge tone={statusTone[selected.status]}>{statusLabel[selected.status]}</Badge>
            </div>

            <div className={styles.panelSection}>
              <span className={styles.panelSectionTitle}>Profile</span>
              <dl className={styles.panelFields}>
                <div>
                  <dt>Employee ID</dt>
                  <dd>{selected.employeeId}</dd>
                </div>
                <div>
                  <dt>Department</dt>
                  <dd>{selected.department}</dd>
                </div>
                <div>
                  <dt>Employment Type</dt>
                  <dd>{selected.employmentType}</dd>
                </div>
                <div>
                  <dt>Hire Date</dt>
                  <dd>{formatDate(selected.hireDate)}</dd>
                </div>
              </dl>
            </div>

            <div className={styles.panelSection}>
              <span className={styles.panelSectionTitle}>Contact</span>
              <div className={styles.panelContacts}>
                <span>
                  <Mail size={13} aria-hidden="true" /> {selected.workEmail}
                </span>
                <span>
                  <Phone size={13} aria-hidden="true" /> {selected.workPhone}
                </span>
              </div>
            </div>

            <div className={styles.panelSection}>
              <span className={styles.panelSectionTitle}>Leave Balance (2026)</span>
              <div className={styles.leaveBalance}>
                <span>
                  <strong>{selected.leaveBalance.vacation}</strong> Vacation
                </span>
                <span>
                  <strong>{selected.leaveBalance.sick}</strong> Sick
                </span>
                <span>
                  <strong>{selected.leaveBalance.emergency}</strong> Emergency
                </span>
              </div>
            </div>

            <div className={styles.panelActions}>
              <button type="button" className={styles.panelPrimaryBtn} title="Not implemented yet">
                Edit Profile
              </button>
              <button
                type="button"
                className={styles.panelSecondaryBtn}
                title="Not implemented yet"
              >
                View Full Record
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
