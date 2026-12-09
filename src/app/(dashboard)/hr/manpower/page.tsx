"use client";
import {Tabs} from "@/components/data/HrTools";
import EmployeesPage from "@/app/(dashboard)/hr/employees/page";
import JobDescriptionsPage from "@/app/(dashboard)/hr/job-descriptions/page";
import RecruitmentPage from "@/app/(dashboard)/hr/recruitment/page";
export default function Page(){
 return <Tabs tabs={[
  {label:"Employees",content:<EmployeesPage/>},
  {label:"Job Descriptions",content:<JobDescriptionsPage/>},
  {label:"Recruitment",content:<RecruitmentPage/>},
 ]}/>;
}
