"use client";
import {StatusBadge} from "@/components/data/StatusBadge";
import {SUPPLIER_TERRITORIES} from "@/lib/form-options";
import {DemoRegister,Metrics,SourceLink,opts,type DemoRow} from "@/components/data/DemoRegister";
import {useVendors,useVendorAccreditations,useVendorEvaluations} from "@/lib/demo/sourcing";
import {useState} from "react";
import {confirmDialog} from "@/components/ui/confirm";
import {useFocusRecord,requestFocus} from "@/lib/focus";
import {CompactTabs} from "@/components/data/CompactNavigation";
import {VendorAccreditations,VendorEvaluations} from "@/components/data/VendorCompliance";
import {SupplierPayables} from "@/components/data/SupplierPayables";
import {useSupplierPayables} from "@/lib/demo/payables";
import {recorded,invoiceBalance,php} from "@/lib/supplier-payables";
import {expiryState,ratingSummary,manilaToday} from "@/lib/vendor-compliance";
import styles from "@/components/data/OperationalDraft.module.css";
import {vendorCategories} from "@/lib/fixtures/vendors";
import {CATEGORIES} from "@/lib/pricing/engine";
import {supportedCategories,serviceCategory,isCategory} from "@/lib/pricing/library";
const statuses=["Active","Pending Renewal","Under Review","Inactive"];
// One selection drives both the directory classification and costing eligibility.
const directoryKey=(label:string)=>"directory:"+encodeURIComponent(label);
const directoryLabel=(key:string)=>{try{return decodeURIComponent(key.slice(10));}catch{return key;}};
const primaryLabels:Record<string,string>={flights:"Airlines",accommodations:"Hotels & Resorts",tours:"Tour Operators",transport:"Transport & Transfers",extras:"Travel Insurance"};
function choices(row:DemoRow):string[]{
 if(row.supplierCategories?.trim())return [...new Set(row.supplierCategories.split(",").filter(Boolean))];
 const list:string[]=supportedCategories(row);
 if(row.category&&!serviceCategory(row.category))list.push(directoryKey(row.category));
 return list;
}
function prepareVendor(row:DemoRow):DemoRow{
 const selected=choices(row);
 const previous=serviceCategory(row.category||"")||directoryKey(row.category||"");
 const primary=selected.includes(previous)?previous:selected[0];
 const category=primary?(isCategory(primary)?(primary===previous?row.category:primaryLabels[primary]):directoryLabel(primary)):"";
 return {...row,category,supplierCategories:selected.join(","),serviceCategories:selected.filter(isCategory).join(",")};
}
const defaults:DemoRow={id:"",code:"",name:"",category:"",supplierCategories:"",serviceCategories:"",contact:"",email:"",territory:"",commissionType:"Percentage",commission:"",terms:"",expiry:"",rating:"",status:"Under Review",source:""};
export default function Page(){
 const [stored,save]=useVendors();const [accreditations,saveAccreditations]=useVendorAccreditations();const [evaluations,saveEvaluations]=useVendorEvaluations();
 const [payables,savePayables]=useSupplierPayables();
 const [tab,setTab]=useState("directory");
 useFocusRecord(id=>[stored,accreditations,evaluations,payables].some(list=>list.some(x=>x.id===id)),id=>setTab(accreditations.some(x=>x.id===id)?"accreditations":evaluations.some(x=>x.id===id)?"evaluations":payables.some(x=>x.id===id)?"payables":"directory"),false);
 return <div className={styles.stack}><CompactTabs label="Vendor sections" value={tab} items={[{value:"directory",label:"Directory",count:stored.length},{value:"accreditations",label:"Accreditations",count:accreditations.length},{value:"evaluations",label:"Evaluations",count:evaluations.length},{value:"payables",label:"Payables",count:payables.filter(r=>r.kind==="invoice").length}]} onChange={async v=>{if(v!==tab&&await confirmDialog("Switch vendor section? Unsaved form changes will be discarded."))setTab(v);}}/>{tab==="accreditations"?<VendorAccreditations vendors={stored} rows={accreditations} save={saveAccreditations}/>:tab==="evaluations"?<VendorEvaluations vendors={stored} rows={evaluations} save={saveEvaluations}/>:tab==="payables"?<SupplierPayables vendors={stored} rows={payables} save={savePayables}/>:<Directory stored={stored} save={save} accreditations={accreditations} evaluations={evaluations} payables={payables}/>}</div>;
}
function Directory({stored,save,accreditations,evaluations,payables}:{stored:DemoRow[];save:(rows:DemoRow[])=>boolean;accreditations:DemoRow[];evaluations:DemoRow[];payables:DemoRow[]}){
 const today=manilaToday();
 const invoices=(id:string)=>payables.filter(r=>r.kind==="invoice"&&r.vendorId===id&&recorded(r));
 const balance=(id:string)=>php(invoices(id).reduce((n,i)=>n+invoiceBalance(payables,i,today),0));
 const compliance=(id:string)=>accreditations.filter(a=>a.vendorId===id&&a.status!=="Archived");
 const summary=(id:string)=>{const list=compliance(id);return list.length?list.length+" records · "+list.filter(a=>expiryState(a,today)==="Expired").length+" expired · "+list.filter(a=>expiryState(a,today)==="Expiring soon").length+" expiring":"No records";};
 const rating=(id:string)=>{const r=ratingSummary(evaluations,id);return r.average===null?"No completed evaluations":r.average.toFixed(2)+" / 5 · "+r.count+" completed";};
 const rows:DemoRow[]=stored.map(x=>({...x,supplierCategories:choices(x).join(",")}));
 const categories=[...CATEGORIES.map(c=>({value:c.id,label:c.label})),...Array.from(new Set([...vendorCategories,...rows.map(x=>x.category),...rows.flatMap(x=>choices(x).filter(k=>k.startsWith("directory:")).map(directoryLabel))].filter(x=>x&&!serviceCategory(x)))).map(label=>({value:directoryKey(label),label}))];
 const labelFor=(key:string)=>categories.find(x=>x.value===key)?.label||(key.startsWith("directory:")?directoryLabel(key):key);
 return <DemoRegister title="Vendors & Suppliers" description="Supplier directory, commercial terms, contracts and accreditation references." addLabel="Add Vendor" rows={rows} save={save} defaults={defaults} filters={[{key:"supplierCategories",label:"Category",options:categories,matches:(row,value)=>choices(row).includes(value)},{key:"status",label:"Status"}]} prepare={prepareVendor} fields={[
 {key:"code",label:"Account / supplier code",required:true,placeholder:"e.g. SUP-013"},
 {key:"name",label:"Supplier name",required:true,placeholder:"e.g. Sample Travel Services"},
 {key:"supplierCategories",label:"Supplier categories",required:true,multiple:true,fullWidth:true,options:categories,help:"Choose every service the supplier provides. Travel service categories determine where the supplier appears in the Cost & Pricing Calculator; other categories remain available for directory records."},
 {key:"contact",label:"Contact person",type:"list",placeholder:"e.g. Maria Santos"},
 {key:"email",label:"Contact email",type:"list",item:"email",placeholder:"e.g. sales@example.com"},
 {key:"territory",label:"Coverage territory",placeholder:"Select coverage territory",options:opts(SUPPLIER_TERRITORIES)},
 {key:"commissionType",label:"Commission arrangement",required:true,options:opts(["Percentage","Other terms"])},
 {key:"commission",label:"Percentage (if applicable)",type:"number",min:0,max:100,placeholder:"e.g. 10"},
 {key:"terms",label:"Other commercial / payment terms",type:"textarea",placeholder:"e.g. Net rate, 30% deposit, balance before travel"},
 {key:"expiry",label:"Contract expiry",type:"date"},
 {key:"rating",label:"Manual quality rating (0–5, optional)",type:"number",min:0,max:5,placeholder:"e.g. 4.5"},
 {key:"status",label:"Accreditation status",required:true,options:opts(statuses)},
 {key:"source",label:"Public sample contract / accreditation link",type:"url",placeholder:"https://example.com/sample-contract"}
 ]} validate={(x,all)=>all.some(y=>y.id!==x.id&&y.code.toLowerCase()===x.code.toLowerCase())?"Supplier code already exists.":x.commissionType==="Percentage"&&!x.commission?"Enter the percentage commission.":x.commissionType==="Other terms"&&!x.terms?"Enter the commercial terms.":undefined} metrics={list=>{const p=list.filter(x=>x.commissionType==="Percentage"&&x.commission!=="");const q=list.filter(x=>x.rating!=="");return <Metrics items={[{label:"Matching suppliers",value:list.length},{label:"Active status",value:list.filter(x=>x.status==="Active").length},{label:"Average eligible commission",value:p.length?(p.reduce((n,x)=>n+Number(x.commission),0)/p.length).toFixed(1)+"%":"—"},{label:"Average entered quality rating",value:q.length?(q.reduce((n,x)=>n+Number(x.rating),0)/q.length).toFixed(1):"—"}]}/>;}} columns={[
 {label:"Supplier / account",render:x=><><strong>{x.name}</strong><small>{x.code}</small></>},{label:"Categories",render:x=>choices(x).map(labelFor).join(" · ")||"—"},{label:"Contact",render:x=><>{x.contact||"—"}<small>{x.email}</small></>},{label:"Coverage",render:x=>x.territory||"—"},{label:"Commission / terms",render:x=><>{x.commissionType==="Percentage"?x.commission+"%":x.terms}<small>{x.commissionType==="Percentage"?x.terms:""}</small></>},{label:"Expiry / status",render:x=><>{x.expiry||"Not supplied"}<small><StatusBadge status={x.status}/></small></>},{label:"Rating",render:x=><>{x.rating||"—"}<small>Internal: {rating(x.id)}</small></>},{label:"Sample payables",render:x=>balance(x.id)},{label:"Accreditation",render:x=><>{summary(x.id)}<small><SourceLink value={x.source}/></small></>}
 ]} profile={{title:x=>x.name,avatar:x=>x.name,subtitle:x=>x.category||"Supplier",description:x=>choices(x).map(labelFor).join(" · ")||undefined,fields:x=>[{label:"Supplier code",value:x.code},{label:"Status",value:<StatusBadge status={x.status}/>},{label:"Contact person",value:x.contact||"—"},{label:"Contact email",value:x.email||"—"},{label:"Coverage territory",value:x.territory||"—"},{label:"Commission / terms",value:x.commissionType==="Percentage"?x.commission+"%":x.terms||"—"},{label:"Contract expiry",value:x.expiry||"Not supplied"},{label:"Manual quality rating",value:x.rating||"—"},{label:"Internal evaluation history",value:<>{rating(x.id)}{evaluations.filter(e=>e.vendorId===x.id).map(e=><div key={e.id}><button type="button" onClick={()=>requestFocus("/sourcing/vendors",e.id)}>{e.reference} · {e.status}</button></div>)}</>},{label:"Accreditation records",value:<>{summary(x.id)}{compliance(x.id).map(a=><div key={a.id}><button type="button" onClick={()=>requestFocus("/sourcing/vendors",a.id)}>{a.reference} · {expiryState(a,today)}</button></div>)}</>},{label:"Sample outstanding payables",value:<>{balance(x.id)}{invoices(x.id).map(i=><div key={i.id}><button type="button" onClick={()=>requestFocus("/sourcing/vendors",i.id)}>{i.reference} · {php(invoiceBalance(payables,i,today))}</button></div>)}</>},{label:"Legacy sample source",value:<SourceLink value={x.source}/>}]}} notice="Status and contract dates are independent; no automatic renewal or accreditation approval is performed. Choose all applicable supplier categories in one list." />;
}
