"use client";
import { expenses,type ExpenseRecord } from "@/lib/fixtures/expenses";
import { useDemoRecords } from "./records";
export type DemoExpense=ExpenseRecord&{service?:string;receipt?:string;projectId?:string;budgetId?:string;exhibitionId?:string;liquidationId?:string;requestId?:string;orderId?:string};
const seed:DemoExpense[]=expenses;
export function useDemoExpenses(){return useDemoRecords<DemoExpense>("met-demo-expenses-v1",seed);}
