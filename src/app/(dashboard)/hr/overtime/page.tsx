"use client";
import {Tabs} from "@/components/data/HrTools";
import {Overtime,Requests,OVERTIME_REQUEST_TYPES} from "@/components/data/LeaveOvertime";
import {useOvertime,useRequests} from "@/lib/demo/hr";
export default function Page(){
 const [requests]=useRequests();const [overtime]=useOvertime();
 return <Tabs tabs={[
  {label:"Overtime requests",count:requests.filter(x=>OVERTIME_REQUEST_TYPES.includes(x.type)).length,content:<Requests types={OVERTIME_REQUEST_TYPES} title="Overtime Requests" legacy={false}/>},
  {label:"Overtime log",count:overtime.length,content:<Overtime/>},
 ]}/>;
}
