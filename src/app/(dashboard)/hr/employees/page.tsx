"use client";

import { useState } from "react";
import { Briefcase, FileText, Users } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { EmployeesPanel } from "./EmployeesPanel";
import { JobDescriptionsPanel } from "../job-descriptions/JobDescriptionsPanel";
import { RecruitmentPanel } from "../recruitment/RecruitmentPanel";
import styles from "./page.module.css";

type MainTab = "employees" | "job-descriptions" | "recruitment";

const primaryBtnLabel: Record<MainTab, string> = {
  employees: "+ Add Employee",
  "job-descriptions": "+ New Job Description",
  recruitment: "+ Create Job Opening",
};

export default function ManpowerPage() {
  const [mainTab, setMainTab] = useState<MainTab>("employees");

  return (
    <div className={styles.page}>
      <Breadcrumb />

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Manpower &amp; JDs</h1>
          <p className={styles.description}>
            Manage employee records, job descriptions, and recruitment in one place.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryBtn} title="Not implemented yet">
            Export
          </button>
          <button type="button" className={styles.primaryBtn} title="Not implemented yet">
            {primaryBtnLabel[mainTab]}
          </button>
        </div>
      </div>

      <div className={styles.mainTabs} role="tablist">
        <button
          type="button"
          className={`${styles.mainTab} ${mainTab === "employees" ? styles.mainTabActive : ""}`}
          onClick={() => setMainTab("employees")}
        >
          <Users size={15} aria-hidden="true" /> Employees
        </button>
        <button
          type="button"
          className={`${styles.mainTab} ${mainTab === "job-descriptions" ? styles.mainTabActive : ""}`}
          onClick={() => setMainTab("job-descriptions")}
        >
          <FileText size={15} aria-hidden="true" /> Job Descriptions
        </button>
        <button
          type="button"
          className={`${styles.mainTab} ${mainTab === "recruitment" ? styles.mainTabActive : ""}`}
          onClick={() => setMainTab("recruitment")}
        >
          <Briefcase size={15} aria-hidden="true" /> Recruitment
        </button>
      </div>

      {mainTab === "employees" && <EmployeesPanel />}
      {mainTab === "job-descriptions" && <JobDescriptionsPanel />}
      {mainTab === "recruitment" && <RecruitmentPanel />}
    </div>
  );
}
