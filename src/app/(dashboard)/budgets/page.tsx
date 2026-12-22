"use client";
import {BudgetsDraft,BudgetSummary,Shell} from "@/components/data/PresentationModules";
import {ForecastRegister,ForecastSummary,ProjectsRegister} from "@/components/data/FinancialPlanning";
import {useBudgets,useForecasts,useProjects} from "@/lib/demo/finance";
import {Tabs} from "@/components/data/HrTools";
export default function Page(){const [budgets]=useBudgets();const [forecasts]=useForecasts();const [projects]=useProjects();return <Tabs tabs={[{label:"Overview",content:<Shell title="Budgets & Forecasts" description="Budget position and forecasts against actual, across every record."><BudgetSummary/><ForecastSummary kind="expenses"/><ForecastSummary kind="sales"/></Shell>},{label:"Budget allocations",count:budgets.length,content:<BudgetsDraft/>},{label:"Expense forecasts",count:forecasts.filter(x=>x.kind==="expenses").length,content:<ForecastRegister kind="expenses"/>},{label:"Sales forecasts",count:forecasts.filter(x=>x.kind==="sales").length,content:<ForecastRegister kind="sales"/>},{label:"Projects & profitability",count:projects.length,content:<ProjectsRegister/>}]}/>;}
