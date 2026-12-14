"use client";
import {wordBytes,excelBytes,printHtml} from "@/lib/project-management/report-exports";
import type {Report} from "@/lib/project-management/reports";
import {recordActivity} from "@/lib/activity-log";
export type ExportKind="pdf"|"word"|"excel";
export function exportSavedReport(report:Report,kind:ExportKind):string|null{
 try{
  if(kind==="pdf"){
   const win=window.open("","_blank");if(!win)return "Allow pop-ups to open the print preview.";
   win.opener=null;win.document.open();win.document.write(printHtml(report));win.document.close();win.focus();win.print();recordActivity({action:"Print requested",module:"Project report (demo)",recordId:report.id});return null;
  }
  const stem="MET-demo-progress-"+report.today+"-"+report.id.slice(0,8);
  const bytes=kind==="word"?wordBytes(report):excelBytes(report);
  const mime=kind==="word"?"application/vnd.openxmlformats-officedocument.wordprocessingml.document":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  const url=URL.createObjectURL(new Blob([bytes],{type:mime}));const a=document.createElement("a");a.href=url;a.download=stem+(kind==="word"?".docx":".xlsx");a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  return null;
 }catch{return "Export could not be created.";}
}
