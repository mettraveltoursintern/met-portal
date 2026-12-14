"use client";
import {DemoRegister,opts,type DemoRow} from "./DemoRegister";
import {ruleError,roles,php,cents} from "@/lib/pr-budget-routing";
import {StatusBadge} from "./StatusBadge";
import styles from "./OperationalDraft.module.css";
const defaults:DemoRow={id:"",name:"",department:"",minimum:"",maximum:"",effectiveFrom:"",effectiveTo:"",steps:"",status:"Draft",revision:""};
export function PRRoutingRules({rows,save,departments}:{rows:DemoRow[];save:(rows:DemoRow[])=>boolean;departments:string[]}){
 return <DemoRegister title="Purchase request routing rules" description="Configure fictional department and amount-based review sequences. No MET approval authorities or thresholds have been preconfigured." addLabel="Add routing rule" rows={rows} save={save} defaults={defaults} fields={[
 {key:"name",label:"Rule / version name",required:true,placeholder:"e.g. Demo Operations v1"},{key:"department",label:"Department",required:true,options:opts(departments)},
 {key:"minimum",label:"Minimum PHP (inclusive)",required:true,type:"number",min:0.01,step:"0.01"},{key:"maximum",label:"Maximum PHP (inclusive)",required:true,type:"number",min:0.01,step:"0.01"},
 {key:"effectiveFrom",label:"Effective from (submission date)",required:true,type:"date"},{key:"effectiveTo",label:"Effective until (inclusive)",required:true,type:"date"},
 {key:"steps",label:"Fictional reviewer roles in order",required:true,type:"textarea",fullWidth:true,help:"One role per line, up to five distinct roles. These are simulated labels, not user permissions."},{key:"status",label:"Rule status",required:true,options:opts(["Draft","Active","Archived"])}
 ]} prepare={r=>({...r,revision:r.revision||r.id})} validate={(r,all)=>ruleError(r,all,departments)} columns={[{label:"Rule / department",render:r=><>{r.name}<small>{r.department}</small></>},{label:"PHP amount range",render:r=>php(cents(r.minimum)||0)+" – "+php(cents(r.maximum)||0)},{label:"Effective dates",render:r=>r.effectiveFrom+" to "+r.effectiveTo},{label:"Review sequence",render:r=>roles(r.steps).map((s,i)=><small key={s}>{i+1}. {s}</small>)},{label:"Status",render:r=><StatusBadge status={r.status}/>}]} filters={[{key:"department",label:"Department"},{key:"status",label:"Status"}]} extra={<div className={styles.notice}>Create and activate a fictional rule before filing a PR. No default or fallback approval exists. Active rule ranges must not overlap. Published rules are immutable; archive and create a new named version to change future routing. Pending requests retain their saved review sequence.</div>}/>;
}
