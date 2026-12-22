"use client";
import {StatusBadge} from "@/components/data/StatusBadge";
import {EXHIBITION_SCOPES} from "@/lib/form-options";
import {DemoRegister,SourceLink,opts,money,type DemoRow} from "@/components/data/DemoRegister";
import {useDemoExpenses} from "@/lib/demo/expenses";
import {useExhibitions} from "@/lib/demo/sourcing";
import {sumMoney} from "@/lib/demo/finance";
import {Dashboard,Pair,Card,KpiRow,Kpi,Delta,Headline,ColumnChart,LineChart,alignMonths,TintList,Note} from "@/components/summary/Summary";
import {shareOf,monthSeries,monthName} from "@/lib/executive-summary";
import { formatDate } from "@/lib/ui-format";
const defaults:DemoRow={id:"",code:"",name:"",scope:"",venue:"",location:"",start:"",end:"",year:"",quarter:"",lead:"",team:"",booth:"",budget:"",committed:"0",status:"Planning",source:""};
export default function Page(){
 const [rows,save]=useExhibitions();const [expenses]=useDemoExpenses();const actual=(id:string)=>expenses.filter(e=>e.exhibitionId===id&&e.status==="posted").reduce((n,e)=>n+e.amount,0);
 return <DemoRegister allowCards title="Upcoming Exhibitions" description="Trade show roadmap, assignments and planned commitments." addLabel="Add Exhibition" rows={rows} save={save} defaults={defaults} filters={[{key:"year",label:"Year"},{key:"quarter",label:"Quarter"},{key:"scope",label:"Scope"},{key:"status",label:"Status"}]} fields={[
 {key:"code",placeholder:"e.g. EXH-2027-001",label:"Exhibition code",required:true},{key:"name",placeholder:"e.g. Sample Travel & Tourism Expo",label:"Event / trade show",required:true},{key:"scope",placeholder:"Select scope",label:"Scope",required:true,options:opts(EXHIBITION_SCOPES)},{key:"venue",placeholder:"e.g. Sample Convention Center",label:"Venue",required:true},{key:"location",placeholder:"e.g. Pasay City, Philippines",label:"Location",required:true},{key:"start",help:"First day of the exhibition; year and quarter are derived from this date.",label:"Start date",type:"date",required:true},{key:"end",help:"Last day of the exhibition.",label:"End date",type:"date",required:true},{key:"lead",placeholder:"e.g. Demo event coordinator",label:"Demo event lead"},{key:"team",type:"list",placeholder:"e.g. Demo sales staff",label:"Demo team members"},{key:"booth",placeholder:"e.g. Hall A, Booth B12",label:"Booth reference"},{key:"budget",help:"Total planned exhibition budget in PHP.",placeholder:"e.g. 100000.00",label:"Estimated budget PHP",type:"number",min:0,required:true},{key:"committed",help:"Amount already committed, not actual expenses paid.",placeholder:"e.g. 35000.00",label:"Committed spend PHP",type:"number",min:0,required:true},{key:"status",placeholder:"Select exhibition status",label:"Status",required:true,options:opts(["Planning","Confirmed","Under Review"])},{key:"source",placeholder:"https://example.com/sample-event",label:"Public sample event resource URL",type:"url"}
 ]} transform={(x,key)=>key==="start"?{...x,year:x.start.slice(0,4),quarter:x.start?"Q"+Math.ceil(Number(x.start.slice(5,7))/3):""}:x} validate={(x,all)=>x.end<x.start?"End date must not precede start date.":all.some(y=>y.id!==x.id&&y.code.toLowerCase()===x.code.toLowerCase())?"Exhibition code already exists.":undefined} recordsLabel="Exhibitions" overview={list=>{const budget=sumMoney(list.map(x=>Number(x.budget))),committed=sumMoney(list.map(x=>Number(x.committed))),posted=sumMoney(list.map(x=>actual(x.id)));
  const sorted=list.slice().sort((a,b)=>a.start.localeCompare(b.start)),next=sorted[0];
  const tintOf=(st:string)=>/confirm/i.test(st)?"mint" as const:/review/i.test(st)?"pink" as const:"ice" as const;
  return <Dashboard label="Exhibition budget summary">
   <Card plain title="Exhibition budgets" subtitle={list.length+(list.length===1?" exhibition":" exhibitions")+" · soonest first"}>
    {list.length===0?<Note>No exhibitions recorded yet.</Note>:<KpiRow label="Exhibition budget figures">
     <Kpi label="Budget" value={money(budget)}/>
     <Kpi label="Committed" value={money(committed)} delta={<Delta tone={committed>budget?"bad":"neutral"} dir={committed>budget?"up":undefined}>{shareOf(committed,budget)}% of budget</Delta>} note="Spend already agreed"/>
     <Kpi label="Posted actual" value={money(posted)} note="From linked expenses"/>
     <Kpi label="Remaining after commitments" value={money(budget-committed)} tone={budget-committed<0?"bad":undefined}/>
    </KpiRow>}
   </Card>
   {list.length>0&&<>
   <Card title="Budget and commitments by month" subtitle="Amounts added up for the exhibitions starting each month">
    {(()=>{const by=(f:(x:DemoRow)=>number)=>monthSeries(sorted.map(x=>({date:x.start,value:f(x)})));const m=alignMonths([by(x=>Number(x.budget)),by(x=>Number(x.committed))]);return <LineChart name="Budget and commitments by month" labels={m.periods.map(p=>monthName(p))} fullLabels={m.periods.map(p=>monthName(p,true))} format={money} series={[{key:"committed",label:"Committed",tone:"main",values:m.values[1]},{key:"budget",label:"Budget",tone:"alt",values:m.values[0]}]}/>;})()}
   </Card>
   <Pair>
    <Card title="Committed by exhibition" subtitle="Each bar shows how much of that exhibition's budget is committed">
     <Headline value={money(committed)} sub={"of "+money(budget)+" budgeted"} compare={<><Delta tone="neutral">{shareOf(committed,budget)}%</Delta><span>of the total budget committed</span></>}/>
     <ColumnChart name="Share of budget committed by exhibition" max={100} columns={sorted.map(x=>({key:x.id,label:formatDate(x.start).replace(/,? \d{4}$/,""),value:shareOf(Number(x.committed),Number(x.budget)),display:Math.round(shareOf(Number(x.committed),Number(x.budget)))+"%",highlight:x.id===next.id}))} average={{value:shareOf(committed,budget),label:"Avg "+Math.round(shareOf(committed,budget))+"%"}} highlightLabel="Next exhibition" averageLabel="Share committed overall"/>
    </Card>
    <Card title="Upcoming" subtitle={"Next: "+next.name+" · "+formatDate(next.start)}>
     <TintList items={sorted.map(x=>({key:x.id,tint:tintOf(String(x.status)),title:x.name,meta:formatDate(x.start)+" · "+x.location,value:money(x.budget),badge:<Delta tone="neutral">{String(x.status)}</Delta>}))} legend={[{tint:"mint",label:"Confirmed"},{tint:"ice",label:"Planning"},{tint:"pink",label:"Under review"}]}/>
    </Card>
   </Pair>
   </>}
  </Dashboard>;}} columns={[
 {label:"Code / exhibition",render:x=><><strong>{x.name}</strong><small>{x.code}</small></>},{label:"Scope / quarter",render:x=><>{x.scope}<small>{x.year} · {x.quarter}</small></>},{label:"Event dates",render:x=>formatDate(x.start)+" to "+formatDate(x.end)},{label:"Venue / location",render:x=><>{x.venue}<small>{x.location}</small></>},{label:"Booth / lead / team",render:x=><>{x.booth||"—"}<small>{x.lead} · {x.team}</small></>},{label:"Budget",render:x=>money(x.budget)},{label:"Committed",render:x=>money(x.committed)},{label:"Remaining vs commitments",render:x=>money(Number(x.budget)-Number(x.committed))},{label:"Posted actual / remaining vs actual",render:x=><>{money(actual(x.id))}<small>{money(Number(x.budget)-actual(x.id))} remaining</small></>},{label:"Status / source",render:x=><><StatusBadge status={x.status}/><small><SourceLink value={x.source}/></small></>}
 ]} notice="Budget and commitments are manually entered demonstration amounts in PHP. Posted actual expenses are calculated separately from commitments using explicit exhibition links in Expenses. No double counting of commitments as actuals." />;
}
