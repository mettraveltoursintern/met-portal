"use client";
import {useDemoRecords} from "./records";
import type {DemoRow} from "@/components/data/DemoRegister";
import type {DemoExpense} from "./expenses";
export type Sale={id:string;date:string;client:string;service:string;handler:string;amount:number;cost?:number;proof?:string;projectId?:string;accountId?:string;quotationId?:string;bookingId?:string;employeeId?:string;status:"Quoted"|"Confirmed"|"Collected"};
export type Budget={id:string;period:string;department:string;purpose:string;allocated:number;used:number;usageMode?:"manual"|"linked";category?:string;source?:string;status:"Draft"|"For review"|"Approved"};
const salesSeed:Sale[]=[
{id:"DEMO-001",date:"2026-12-01",client:"Example Client A",service:"Tour Packages",handler:"Demo Coordinator A",amount:41225,cost:30000,status:"Confirmed"},
{id:"DEMO-002",date:"2026-12-03",client:"Example School",service:"Educational Tours",handler:"Demo Coordinator B",amount:75000,cost:50000,status:"Quoted"},
{id:"DEMO-003",date:"2026-12-04",client:"Example Client B",service:"Transport",handler:"Demo Coordinator A",amount:8500,cost:6000,status:"Collected"},
{id:"DEMO-004",date:"2026-12-05",client:"Example Company",service:"Accommodation",handler:"Demo Coordinator C",amount:24000,cost:15000,status:"Confirmed"},
{id:"DEMO-005",date:"2026-10-12",client:"Example Client C",service:"Tour Packages",handler:"Demo Coordinator A",amount:31000,cost:22000,status:"Collected"},
{id:"DEMO-006",date:"2026-11-09",client:"Example Client D",service:"Transport",handler:"Demo Coordinator C",amount:52500,cost:36000,status:"Collected"},
{id:"DEMO-007",date:"2026-11-21",client:"Example Client E",service:"Accommodation",handler:"Demo Coordinator B",amount:18000,cost:12000,status:"Confirmed"},
];
const budgetSeed:Budget[]=[
{id:"B-DEMO-01",period:"2026-12",department:"Operations",purpose:"Travel operations",allocated:100000,used:42000,status:"Approved"},
{id:"B-DEMO-02",period:"2026-12",department:"Marketing",purpose:"Promotions and events",allocated:50000,used:17500,status:"Approved"},
{id:"B-DEMO-03",period:"2026-12",department:"Administration",purpose:"Office supplies",allocated:25000,used:8000,status:"For review"},
];

export const useSales=()=>useDemoRecords("met-demo-sales-v1",salesSeed);
export const useBudgets=()=>useDemoRecords("met-demo-budgets-v1",budgetSeed);
const empty:DemoRow[]=[];
export const useProjects=()=>useDemoRecords("met-demo-financial-projects-v1",empty);
export const useForecasts=()=>useDemoRecords("met-demo-financial-forecasts-v1",empty);
export const isConfirmed=(s:Sale)=>s.status==="Confirmed"||s.status==="Collected";
export const validCost=(s:Sale)=>typeof s.cost==="number"&&Number.isFinite(s.cost)&&s.cost>=0;
export const sumMoney=(values:number[])=>values.reduce((n,v)=>n+Math.round(v*100),0)/100;
export const budgetUsage=(b:Budget,expenses:DemoExpense[])=>b.usageMode==="linked"?sumMoney(expenses.filter(e=>e.budgetId===b.id&&e.status==="posted"&&e.department===b.department&&e.date.slice(0,7)===b.period).map(e=>e.amount)):b.used;
export function financialTotals(sales:Sale[],expenses:DemoExpense[]){const recognized=sales.filter(isConfirmed),posted=expenses.filter(e=>e.status==="posted");const revenue=sumMoney(recognized.map(s=>s.amount)),collected=sumMoney(recognized.filter(s=>s.status==="Collected").map(s=>s.amount)),quoted=sumMoney(sales.filter(s=>s.status==="Quoted").map(s=>s.amount)),operating=sumMoney(posted.map(e=>e.amount));const complete=recognized.every(validCost),cost=complete?sumMoney(recognized.map(s=>s.cost!)):null,gross=cost===null?null:sumMoney([revenue,-cost]),net=gross===null?null:sumMoney([gross,-operating]);return {revenue,collected,quoted,operating,cost,gross,net,count:recognized.length,missingCost:recognized.filter(s=>!validCost(s)).length};}
export function exportFinanceCsv(name:string,rows:(string|number)[][]){const csv=rows.map(row=>row.map(v=>{let s=String(v);if(typeof v==="string"&&/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}).join(",")).join("\r\n");const url=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
