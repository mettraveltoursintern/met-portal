"use client";
import {BudgetsDraft} from "@/components/data/PresentationModules";
import {ForecastRegister,ProjectsRegister} from "@/components/data/FinancialPlanning";
import {Tabs} from "@/components/data/HrTools";
export default function Page(){return <Tabs tabs={[{label:"Budget allocations",content:<BudgetsDraft/>},{label:"Expense forecasts",content:<ForecastRegister kind="expenses"/>},{label:"Sales forecasts",content:<ForecastRegister kind="sales"/>},{label:"Projects & profitability",content:<ProjectsRegister/>}]}/>;}
