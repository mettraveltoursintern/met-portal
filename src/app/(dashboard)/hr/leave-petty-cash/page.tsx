"use client";
import {Tabs} from "@/components/data/HrTools";
import AttendancePage from "@/app/(dashboard)/hr/attendance/page";
import PettyCashPage from "@/app/(dashboard)/hr/petty-cash/page";
export default function Page(){
 return <Tabs tabs={[
  {label:"Leave & Attendance",content:<AttendancePage/>},
  {label:"Petty Cash & Liquidation",content:<PettyCashPage/>},
 ]}/>;
}
