"use client";
import {Tabs} from "@/components/data/HrTools";
import {LeaveFocus} from "@/components/data/LeaveFocus";
import {Attendance,Balances,Requests,LEAVE_REQUEST_TYPES} from "@/components/data/LeaveOvertime";
import {useAttendance,useRequests} from "@/lib/demo/hr";
export default function Page(){
 const [attendance]=useAttendance();const [requests]=useRequests();
 return <><LeaveFocus/><Tabs tabs={[
  {label:"Leave requests",count:requests.filter(x=>LEAVE_REQUEST_TYPES.includes(x.type)).length,content:<Requests types={LEAVE_REQUEST_TYPES} title="Leave & Official Business Requests"/>},
  {label:"Leave balances",content:<Balances/>},
  {label:"Attendance",count:attendance.length,content:<Attendance/>},
 ]}/></>;
}
