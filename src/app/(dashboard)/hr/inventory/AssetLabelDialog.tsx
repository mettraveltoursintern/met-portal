"use client";
import {useMemo,useRef,useState} from "react";
import {Modal} from "@/components/ui/Modal";
import {recordActivity} from "@/lib/activity-log";
import type {DemoRow} from "@/components/data/DemoRegister";
import {barcodeShape,labelProblem,qrShape} from "@/lib/inventory/labels.mjs";
import styles from "./AssetLabelDialog.module.css";

const MAX_LABELS=100;
// Deliberately separate print document: no application chrome or other records.
const printCss=`
*{box-sizing:border-box}body{margin:10mm;font:13px Arial,sans-serif;color:#111;background:#fff}
[data-label-grid]{display:flex;flex-wrap:wrap;align-items:flex-start;gap:3mm}
[data-asset-label]{width:95mm;min-height:52mm;border:1px solid #aaa;padding:3mm;background:#fff;break-inside:avoid;page-break-inside:avoid;color:#111}
[data-owner]{font-weight:bold;text-align:center;font-size:13px;border-bottom:1px solid #aaa;padding-bottom:2mm}
[data-label-main]{display:flex;gap:3mm;align-items:center;margin:2mm 0}
[data-qr]{width:24mm;height:24mm;flex:none;display:block}
[data-item-name]{font-size:13px;font-weight:bold;overflow-wrap:anywhere}
[data-label-code]{font-weight:bold;overflow-wrap:anywhere;font-size:12px}
[data-barcode]{width:100%;height:10mm;display:block}
[data-barcode-text]{text-align:center;font-size:11px;overflow-wrap:anywhere}
[data-print-control]{margin-bottom:5mm;font:inherit;padding:8px 14px}
@page{margin:8mm}
@media print{body{margin:0}[data-print-control]{display:none}}
`;

function AssetLabel({row}:{row:DemoRow}){
 const qr=qrShape(row.code),bar=barcodeShape(row.code);
 return <article data-asset-label="" className={styles.label}>
  <div data-owner="" className={styles.owner}>Property of MET Travel</div>
  <div data-label-main="" className={styles.labelMain}>
   <svg data-qr="" className={styles.qr} viewBox={`0 0 ${qr.width} ${qr.width}`} role="img" aria-label={`QR code for ${row.code}`} shapeRendering="crispEdges"><rect width={qr.width} height={qr.width} fill="white"/><path d={qr.path} fill="black"/></svg>
   <div><div data-item-name="" className={styles.itemName}>{row.name}</div><div data-label-code="" className={styles.code}>{row.code}</div></div>
  </div>
  <svg data-barcode="" className={styles.barcode} viewBox={`0 0 ${bar.width} 40`} preserveAspectRatio="none" role="img" aria-label={`Code 128 barcode for ${row.code}`} shapeRendering="crispEdges"><rect width={bar.width} height={40} fill="white"/><path d={bar.path} fill="black"/></svg>
  <div data-barcode-text="" className={styles.barcodeText}>{row.code}</div>
 </article>;
}

export function AssetLabelDialog({rows,initialIds,onClose}:{rows:DemoRow[];initialIds:string[];onClose:()=>void}){
 const [selected,setSelected]=useState(initialIds),[query,setQuery]=useState(""),[message,setMessage]=useState("");
 const printArea=useRef<HTMLDivElement>(null);
 const problems=useMemo(()=>{
  const seen=new Map<string,number>();
  for(const r of rows){const key=(r.code||"").toUpperCase();seen.set(key,(seen.get(key)||0)+1);}
  return new Map(rows.map(r=>[r.id,labelProblem(r.code)||((seen.get((r.code||"").toUpperCase())||0)>1?"Duplicate reference; contact the inventory custodian.":null)]));
 },[rows]);
 const available=rows.filter(r=>!problems.get(r.id));
 const visible=rows.filter(r=>[r.name,r.code,r.category].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 const chosen=available.filter(r=>selected.includes(r.id)).slice(0,MAX_LABELS);
 const toggle=(id:string)=>setSelected(old=>old.includes(id)?old.filter(x=>x!==id):old.length<MAX_LABELS?[...old,id]:old);
 function print(){
  if(!chosen.length||!printArea.current)return;
  const popup=window.open("","_blank","width=960,height=760");
  if(!popup){setMessage("Allow pop-ups for this site, then try Print again.");return;}
  try{
   popup.opener=null;
   const doc=popup.document;
   doc.title="MET Travel — inventory labels";
   const style=doc.createElement("style");style.textContent=printCss;doc.head.appendChild(style);
   const printButton=doc.createElement("button");printButton.textContent="Print / Save as PDF";printButton.setAttribute("data-print-control","");
   const requestPrint=()=>{for(const row of chosen)recordActivity({action:"Print requested",module:"Inventory",recordId:row.id});popup.focus();popup.print();};
   printButton.addEventListener("click",requestPrint);
   doc.body.append(printButton,doc.importNode(printArea.current,true));
   setMessage("Print view opened. Select Print / Save as PDF there and use actual size (100%).");
   popup.focus();
  }catch{popup.close();setMessage("Could not open the print view. Please try again.");}
 }
 return <Modal title="Inventory labels" subtitle="Permanent references · QR code and Code 128" size="lg" onClose={onClose} footer={<><button type="button" className={styles.secondary} onClick={onClose}>Close</button><button type="button" className={styles.primary} onClick={print} disabled={!chosen.length}>Print {chosen.length||""} {chosen.length===1?"label":"labels"}</button></>}>
  <div className={styles.layout}>
   <section className={styles.selection}>
    <label htmlFor="label-search">Find inventory records</label>
    <input id="label-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search name, reference or category"/>
    <div className={styles.selectionActions}><button type="button" onClick={()=>setSelected(visible.filter(r=>!problems.get(r.id)).slice(0,MAX_LABELS).map(r=>r.id))}>Select results (max {MAX_LABELS})</button><button type="button" onClick={()=>setSelected([])}>Clear</button></div>
    <div className={styles.list}>{visible.map(r=><label key={r.id} className={styles.option}><input type="checkbox" checked={selected.includes(r.id)&&!problems.get(r.id)} disabled={!!problems.get(r.id)||(!selected.includes(r.id)&&selected.length>=MAX_LABELS)} onChange={()=>toggle(r.id)}/><span><strong>{r.name||"Unnamed item"}</strong><small>{r.code||"Missing reference"}</small>{problems.get(r.id)&&<small className={styles.error}>{problems.get(r.id)}</small>}{Number(r.quantity)>1&&<small>Grouped stock record — not an individual unit</small>}</span></label>)}{!visible.length&&<p>No matching inventory records.</p>}</div>
   </section>
   <section className={styles.preview}>
    <h3>Label preview <small>{chosen.length} selected</small></h3>
    <p>Print at actual size (100%). One 95 mm label per inventory record; grouped supplies share a stock reference. Register individually accountable equipment as separate records.</p>
    <div ref={printArea} data-label-grid="" className={styles.grid}>{chosen.map(row=><AssetLabel key={row.id} row={row}/>)}</div>
    {!chosen.length&&<p>Select a record to preview its label.</p>}
    <p>Both codes contain only the permanent reference. No employee details or temporary preview URLs are encoded. Use Scan asset to look up the reference in this browser’s inventory.</p>
    {message&&<p role="status">{message}</p>}
   </section>
  </div>
 </Modal>;
}
