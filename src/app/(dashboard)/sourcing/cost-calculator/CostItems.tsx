"use client";
import {confirmDialog} from "@/components/ui/confirm";
import {Select} from "@/components/ui/Select";
import {Fragment,useState} from "react";
import {ChevronRight,Trash2} from "lucide-react";
import {CompactTabs} from "@/components/data/CompactNavigation";
import {CATEGORIES,MARKUP_MATRIX,type CategoryId,type ClientSegment,type Currency,type LineItemInput,type LineItemResult} from "@/lib/pricing/engine";
import {serviceCategory,type ItemPreset,type SupplierRecord} from "@/lib/pricing/library";
import {quantityWarning} from "@/lib/pricing/workflow";
import {UnitBasisField} from "./UnitBasisField";
import type {DemoRow} from "@/components/data/DemoRegister";
import {SupplierSelect} from "./CostingLibrary";
import base from "@/components/data/OperationalDraft.module.css";
import styles from "./page.module.css";

export type EditableCostLine=Omit<LineItemInput,"qty"|"unitCost"|"markupPct">&{qty:string;unitCost:string;markup:string;unitBasis?:string;manualSupplier?:string};
type Scope=CategoryId|"all";
type Mode="manual"|"library"|"rate"|"booking";
const modes:{value:Mode;label:string;description:string}[]=[
 {value:"manual",label:"Manual entry",description:"Enter a new service and supplier cost."},
 {value:"library",label:"Item library",description:"Reuse a saved service and specifications."},
 {value:"rate",label:"Contracted rate",description:"Copy an active supplier net rate."},
 {value:"booking",label:"Supplier booking",description:"Copy an entire unused booking total."}
];
const nameOf=(id:CategoryId)=>CATEGORIES.find(c=>c.id===id)?.label||id;
const shortOf=(id:CategoryId)=>CATEGORIES.find(c=>c.id===id)?.short||id;
const money=(n:number,currency:Currency)=>n.toLocaleString("en-PH",{style:"currency",currency,minimumFractionDigits:2,maximumFractionDigits:2});
const hints:Record<CategoryId,{name:string;details:string;supplier:string;qty:string}>={
 flights:{name:"Round-trip airfare",details:"MNL–CEB, 20 kg baggage",supplier:"Airline or ticketing agency",qty:"10"},
 accommodations:{name:"Deluxe hotel room",details:"Twin sharing, 2 nights",supplier:"Local hotel or resort",qty:"6"},
 tours:{name:"Guided city tour",details:"Half-day, entrance included",supplier:"Local tour operator",qty:"10"},
 transport:{name:"Airport transfer",details:"12-seater van, round trip",supplier:"Van rental company",qty:"2"},
 extras:{name:"Travel insurance",details:"5-day coverage per traveler",supplier:"Insurance provider",qty:"10"}
};
type Props={items:EditableCostLine[];category:string;onCategory:(value:string)=>void;currency:Currency;pax:number;segment:ClientSegment;vendors:SupplierRecord[];presets:ItemPreset[];rates:DemoRow[];bookings:DemoRow[];getLine:(item:EditableCostLine)=>LineItemResult|null;onAdd:(category:CategoryId)=>string;onPreset:(preset:ItemPreset)=>string;onRate:(id:string,target:CategoryId)=>string|null;onBooking:(id:string,target:CategoryId)=>string|null;onPatch:(id:string,patch:Partial<EditableCostLine>)=>void;onDelete:(id:string)=>void;onApply:()=>void;saveAttempted:boolean};
export function CostItems({items,category,onCategory,currency,pax,segment,vendors,presets,rates,bookings,getLine,onAdd,onPreset,onRate,onBooking,onPatch,onDelete,onApply,saveAttempted}:Props){
 const [collapsed,setCollapsed]=useState<Partial<Record<CategoryId,boolean>>>({});
 const [expanded,setExpanded]=useState<Record<string,boolean>>({});
 const [scope,setScope]=useState<Scope|null>(null);
 const [mode,setMode]=useState<Mode>("manual");
 const [target,setTarget]=useState<CategoryId|"">("");
 const [selected,setSelected]=useState("");
 const [message,setMessage]=useState("");
 const [search,setSearch]=useState("");
 const openAdd=(s:Scope)=>{setScope(s);setMode("manual");setTarget(s==="all"?"":s);setSelected("");setSearch("");setMessage("");requestAnimationFrame(()=>{const panel=document.getElementById("costing-add-panel");panel?.scrollIntoView({block:"nearest"});panel?.focus({preventScroll:true});});};
 const closeAdd=()=>{setScope(null);setSelected("");setTarget("");setMessage("");setSearch("");};
 const switchMode=(m:Mode)=>{setMode(m);setSelected("");setSearch("");setTarget(scope==="all"?"":scope||"");setMessage("");};
 const match=(id:CategoryId|null)=>scope==="all"||id===scope;
 const visiblePresets=presets.filter(x=>match(x.category));
 const visibleRates=rates.filter(r=>match(serviceCategory(r.category)));
 const visibleBookings=bookings.filter(b=>match(serviceCategory(b.category)));
 const records=mode==="library"?visiblePresets.map(x=>({id:x.id,category:x.category,label:x.description+(x.details?" · "+x.details:"")})):mode==="rate"?visibleRates.map(r=>({id:r.id,category:serviceCategory(r.category),label:r.partner+" · "+r.currency+" "+r.net+" / "+r.unit})):mode==="booking"?visibleBookings.map(b=>({id:b.id,category:serviceCategory(b.category),label:b.reference+" · "+b.supplier+" · "+b.currency+" "+b.cost})): [];
 const record=records.find(x=>x.id===selected);
 const selectedCategory=mode==="manual"?target:record?.category||target;
 const filtered=records.filter(x=>x.id===selected||x.label.toLowerCase().includes(search.trim().toLowerCase()));
 function addItem(){
  if(!selectedCategory||scope===null||(scope!=="all"&&scope!==selectedCategory)){setMessage("Choose a category for this item.");return;}
  let id:string|null=null;
  if(mode==="manual")id=onAdd(selectedCategory);
  else if(!record){setMessage("Choose an available record.");return;}
  else if(mode==="library"){const p=visiblePresets.find(x=>x.id===selected);if(p)id=onPreset(p);}
  else if(mode==="rate")id=onRate(selected,selectedCategory);
  else id=onBooking(selected,selectedCategory);
  if(!id){setMessage("This record is no longer available. Select another record.");return;}
  setCollapsed(old=>({...old,[selectedCategory]:false}));setExpanded(old=>({...old,[id!]:mode!=="booking"}));closeAdd();
 }
 return <section id="costing-items" tabIndex={-1} className={base.stack}>
  <CompactTabs label="Cost categories" items={[{value:"all",label:"All items",count:items.length},...CATEGORIES.map(c=>({value:c.id,label:c.short,count:items.filter(x=>x.category===c.id).length}))]} value={category} onChange={v=>{onCategory(v);closeAdd();}}/>
  <div className={base.header}><h2>{category==="all"?"Cost items":nameOf(category as CategoryId)}</h2><div className={base.actions}><button type="button" className={base.primary} onClick={()=>openAdd(category as Scope)}>+ Add item</button><button type="button" disabled={!items.length} onClick={onApply}>Apply recommended markups</button></div></div>
  {scope!==null&&<section id="costing-add-panel" tabIndex={-1} className={styles.addPanel} aria-label="Add cost item"><div className={base.header}><div><h3>Add cost item {scope==="all"?"": "· "+shortOf(scope)}</h3><p>Choose one method. Imported costs retain their source references.</p></div><button type="button" onClick={closeAdd}>Cancel</button></div>
   <div className={styles.addModes}>{modes.map(m=><button key={m.value} type="button" aria-pressed={mode===m.value} onClick={()=>switchMode(m.value)}><strong>{m.label}</strong><small>{m.description}</small></button>)}</div>
   {mode!=="manual"&&<div className={styles.addFields}><label>Search records<input value={search} placeholder="Search name, supplier or reference…" onChange={e=>setSearch(e.target.value)}/></label><label>{mode==="library"?"Saved cost item":mode==="rate"?"Contracted rate":"Supplier booking"}<Select value={selected} onChange={e=>{setSelected(e.target.value);setTarget(scope==="all"?"":scope);setMessage("");}}><option value="">{records.length?"Choose a record…":"No matching records"}</option>{filtered.map(r=><option key={r.id} value={r.id}>{scope==="all"?(r.category?shortOf(r.category)+" · ":"Uncategorized · "):""}{r.label}</option>)}</Select></label></div>}
   {scope==="all"&&(mode==="manual"||record&&!record.category)&&<label>Cost category<Select value={target} onChange={e=>setTarget(e.target.value as CategoryId|"")}><option value="">Choose category…</option>{CATEGORIES.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</Select></label>}
   {mode!=="manual"&&!records.length&&<p className={base.muted}>No eligible {mode==="library"?"presets":mode==="rate"?"active rates":"unused bookings"} match this category{mode==="library"?"":" and "+currency}. Try another method or use All items.</p>}
   {message&&<p role="alert" className={styles.warning}>{message}</p>}
   <div className={base.actions}><button type="button" className={base.primary} disabled={!selectedCategory||(mode!=="manual"&&!record)} onClick={addItem}>Add {mode==="manual"?"manual item":mode==="library"?"preset":mode==="rate"?"rate":"booking"}</button><button type="button" onClick={closeAdd}>Cancel</button></div>
  </section>}
  <p className={base.muted}>Quantity is the number of chargeable units, not necessarily passengers. Expand an item to review supplier, unit basis, specifications and financial details.</p>
  {CATEGORIES.filter(g=>category==="all"||g.id===category).map(group=>{
   const rows=items.filter(x=>x.category===group.id);
   const totals=rows.map(getLine);
   const complete=rows.length>0&&totals.every(x=>x!==null);
   const sum=(key:"totalCost"|"totalSellingPrice"|"grossProfit")=>totals.reduce((s,x)=>s+(x?.[key]??0),0);
   const closed=category==="all"&&(collapsed[group.id]??!rows.length)&&!(saveAttempted&&rows.some(x=>!getLine(x)));
   return <section key={group.id} className={styles.costGroup}><div className={styles.categoryHeader}><button type="button" className={styles.categoryToggle} aria-expanded={!closed} disabled={category!=="all"} onClick={()=>setCollapsed(old=>({...old,[group.id]:!closed}))}><ChevronRight size={16} className={`${styles.groupChevron} ${closed?"":styles.groupChevronOpen}`} aria-hidden="true"/><span>{group.label}<small>{rows.length} {rows.length===1?"item":"items"}</small></span></button><div className={styles.categoryValue}>{complete?<><span>Selling subtotal</span><strong>{money(sum("totalSellingPrice"),currency)}</strong></>:rows.length?<span>Incomplete pricing</span>:null}</div>{category==="all"&&<button type="button" onClick={()=>openAdd(group.id)}>+ Add item</button>}</div>
    <div className={`${styles.collapse} ${closed?"":styles.collapseOpen}`} inert={closed}><div className={styles.collapseClip}>{!rows.length?<p className={base.empty}>No cost items in this category.</p>:<div className={styles.compactWrap}><table className={styles.compactTable}><thead><tr>{["Item / service","Quantity","Unit cost ("+currency+")","Markup %","Total selling ("+currency+")",""].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map(x=>{
     const calc=getLine(x),open=expanded[x.id]??!x.description.trim();
     const warn=quantityWarning(x,pax);
     const invalid=saveAttempted&&!calc;
     const qtyInvalid=saveAttempted&&(!x.qty.trim()||!Number.isFinite(Number(x.qty))||Number(x.qty)<=0||Number(x.qty)>1_000_000);
     const costInvalid=saveAttempted&&(!x.unitCost.trim()||!Number.isFinite(Number(x.unitCost))||Number(x.unitCost)<0||Number(x.unitCost)>1_000_000_000);
     const markupInvalid=saveAttempted&&(!x.markup.trim()||!Number.isFinite(Number(x.markup))||Number(x.markup)<0||Number(x.markup)>1000);
     return <Fragment key={x.id}><tr className={invalid?styles.invalidRow:undefined}>
      <td><div className={styles.itemName}><button type="button" className={styles.detailToggle} title={open?"Hide item details":"Show supplier, unit basis and specifications"} aria-label={(open?"Collapse":"Expand")+" details for "+(x.description||"cost item")} aria-expanded={open} onClick={()=>setExpanded(old=>({...old,[x.id]:!open}))}><ChevronRight size={16} className={`${styles.groupChevron} ${open?styles.groupChevronOpen:""}`} aria-hidden="true"/><span>{open?"Hide details":"Show details"}</span></button><label>Item / service<input id={"costing-item-"+x.id+"-name"} aria-label="Item / service" aria-invalid={invalid&&!x.description.trim()} value={x.description} placeholder={"e.g. "+hints[x.category].name} onChange={e=>onPatch(x.id,{description:e.target.value})}/></label></div>{warn&&<small className={styles.advisory}>{warn}</small>}{invalid&&!x.description.trim()&&<small className={styles.fieldError}>Enter an item or service name.</small>}</td>
      <td><label>Quantity<input id={"costing-item-"+x.id+"-qty"} aria-invalid={qtyInvalid} type="number" min="0.0001" step="any" value={x.qty} readOnly={!!x.bookingId} placeholder={"e.g. "+hints[x.category].qty} onChange={e=>onPatch(x.id,{qty:e.target.value})}/>{qtyInvalid&&<small className={styles.fieldError}>Enter positive units.</small>}</label></td>
      <td><label>Unit cost<input id={"costing-item-"+x.id+"-cost"} aria-invalid={costInvalid} type="number" min="0" step="any" value={x.unitCost} readOnly={!!(x.rateId||x.bookingId)} placeholder="500.00" onChange={e=>onPatch(x.id,{unitCost:e.target.value})}/>{costInvalid&&<small className={styles.fieldError}>Enter a valid net cost.</small>}</label></td>
      <td><label>Markup %<input id={"costing-item-"+x.id+"-markup"} aria-invalid={markupInvalid} type="number" min="0" max="1000" step="any" value={x.markup} onChange={e=>onPatch(x.id,{markup:e.target.value})}/>{markupInvalid&&<small className={styles.fieldError}>0–1,000% required.</small>}</label><small>Guide {(MARKUP_MATRIX[x.category][segment]*100).toFixed(2)}%</small></td>
      <td className={styles.sellingCell}>{calc?money(calc.totalSellingPrice,currency):"—"}</td>
      <td><button type="button" className={styles.iconButton} aria-label={"Delete "+(x.description||"cost item")} title="Delete item" onClick={async ()=>{if(await confirmDialog("Remove this item from the unsaved draft?"))onDelete(x.id);}}><Trash2 size={16}/></button></td>
     </tr><tr className={`${styles.expandedRow} ${open?"":styles.expandedClosed}`}><td colSpan={6}><div className={`${styles.collapse} ${open?styles.collapseOpen:""}`} inert={!open}><div className={styles.collapseClip}><div className={styles.expandedInner}><div className={styles.expandedFields}><label>Specifications<input value={x.details||""} placeholder={"e.g. "+hints[x.category].details} onChange={e=>onPatch(x.id,{details:e.target.value})}/></label><label>Supplier<SupplierSelect vendors={vendors} category={x.category} disabled={!!(x.rateId||x.bookingId)} value={x.vendorId||""} onChange={vendorId=>onPatch(x.id,{vendorId,manualSupplier:"",rateId:"",bookingId:"",sourceNote:x.unitCost.trim()?"Supplier changed; verify the entered unit cost.":""})} manualLabel={(x.rateId||x.bookingId)&&!x.vendorId?(x.manualSupplier||"Imported supplier"):"Manual / unlisted supplier"}/></label>{!x.vendorId&&!x.rateId&&!x.bookingId&&<label>Supplier name (manual)<input value={x.manualSupplier||""} placeholder={"e.g. "+hints[x.category].supplier} onChange={e=>onPatch(x.id,{manualSupplier:e.target.value})}/></label>}<UnitBasisField category={x.category} value={x.unitBasis||""} locked={!!(x.rateId||x.bookingId)} onChange={unitBasis=>onPatch(x.id,{unitBasis})}/></div>{x.sourceNote&&<p className={base.muted}>{x.sourceNote}</p>}<dl className={styles.lineTotals}><div><dt>Total cost</dt><dd>{calc?money(calc.totalCost,currency):"—"}</dd></div><div><dt>Unit selling</dt><dd>{calc?money(calc.unitSellingPrice,currency):"—"}</dd></div><div><dt>Gross profit</dt><dd>{calc?money(calc.grossProfit,currency):"—"}</dd></div></dl></div></div></div></td></tr></Fragment>;
    })}</tbody></table></div>}{complete&&<div className={styles.groupSubtotal}><span>Cost <strong>{money(sum("totalCost"),currency)}</strong></span><span>Gross profit <strong>{money(sum("grossProfit"),currency)}</strong></span><span>Selling <strong>{money(sum("totalSellingPrice"),currency)}</strong></span></div>}</div></div>
   </section>;
  })}
 </section>;
}
