"use client";
import {useMemo,useRef,useState} from "react";
import {Modal} from "@/components/ui/Modal";
import metLogo from "@/assets/met-logo-transparent.png";
import {recordActivity} from "@/lib/activity-log";
import type {DemoRow} from "@/components/data/DemoRegister";
import {barcodeShape,labelProblem,qrShape} from "@/lib/inventory/labels.mjs";
import styles from "./AssetLabelDialog.module.css";

const MAX_LABELS=100;
// One stylesheet for both the in-app preview and the separate print window, so they always match.
// Hex values are the MET palette; the print window has no design tokens. Codes stay black on white to scan.
const labelCss=`
[data-asset-label]{box-sizing:border-box;width:100%;max-width:95mm;min-height:58mm;display:flex;flex-direction:column;background:#fff;color:#1a1b25;border:1px solid #faaab5;border-radius:3mm;overflow:hidden;break-inside:avoid;page-break-inside:avoid;font-family:var(--label-font,var(--font-display,Georgia,serif));line-height:1.3;-webkit-print-color-adjust:exact;print-color-adjust:exact}
[data-asset-label] *{box-sizing:border-box;margin:0}
[data-accent]{height:2.2mm;flex:none;background:linear-gradient(90deg,#ed3c82 0%,#faaab5 55%,#0dbab4 100%)}
[data-label-head]{display:flex;align-items:center;justify-content:space-between;gap:3mm;padding:2.5mm 4mm 2mm;border-bottom:1px solid #ebeef1}
[data-logo]{height:11mm;width:auto;display:block}
[data-owner]{text-align:right;font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:#596171}
[data-owner] strong{display:block;font-size:12px;letter-spacing:.06em;color:#ed3c82}
[data-label-main]{display:flex;gap:4mm;align-items:center;padding:3mm 4mm 2mm}
[data-qr]{width:23mm;height:23mm;flex:none;display:block;border:1px solid #c6fce8;border-radius:2mm;background:#fff}
[data-label-info]{min-width:0;flex:1}
[data-item-name]{font-size:15px;font-weight:700;overflow-wrap:anywhere}
[data-category]{display:inline-block;margin-top:1mm;padding:.4mm 2.5mm;border-radius:999px;background:#e7fffe;border:1px solid #c6fce8;font-size:9px;letter-spacing:.04em}
[data-ref-caption]{margin-top:2mm;font-size:8px;letter-spacing:.14em;text-transform:uppercase;color:#596171}
[data-label-code]{font:700 12px ui-monospace,Menlo,Consolas,monospace;overflow-wrap:anywhere}
[data-barcode-wrap]{margin-top:auto;padding:0 4mm 2.5mm}
[data-barcode]{width:100%;height:10mm;display:block}
[data-barcode-text]{text-align:center;font:10px ui-monospace,Menlo,Consolas,monospace;letter-spacing:.08em;overflow-wrap:anywhere}
`;
// Deliberately separate print document: no application chrome or other records.
const printCss=`
body{margin:10mm;background:#fff;font-family:var(--label-font,Georgia,serif)}
[data-label-grid]{display:flex;flex-wrap:wrap;align-items:flex-start;gap:3mm}
[data-label-grid] [data-asset-label]{width:95mm}
[data-print-control]{margin-bottom:5mm;font:inherit;font-weight:700;padding:9px 16px;border:0;border-radius:6px;background:#ed3c82;color:#fff;cursor:pointer}
@page{margin:8mm}
@media print{body{margin:0}[data-print-control]{display:none}}
`;

// The print window does not load the app's stylesheets, so carry the brand font files across.
function fontFaces(){
 return Array.from(document.styleSheets).flatMap(sheet=>{
  try{return Array.from(sheet.cssRules).filter(rule=>rule instanceof CSSFontFaceRule).map(rule=>rule.cssText.replace(/url\("([^"]+)"\)/g,(_,url)=>`url("${new URL(url,sheet.href||document.baseURI).href}")`));}catch{return [];}
 }).join("");
}

function AssetLabel({row}:{row:DemoRow}){
 const qr=qrShape(row.code),bar=barcodeShape(row.code);
 return <article data-asset-label="">
  <div data-accent=""/>
  <div data-label-head="">
   {/* eslint-disable-next-line @next/next/no-img-element -- copied as-is into the print window */}
   <img data-logo="" src={metLogo.src} alt="MET Travel & Tours"/>
   <div data-owner="">Property of<strong>MET Travel</strong></div>
  </div>
  <div data-label-main="">
   <svg data-qr="" viewBox={`0 0 ${qr.width} ${qr.width}`} role="img" aria-label={`QR code for ${row.code}`} shapeRendering="crispEdges"><rect width={qr.width} height={qr.width} fill="white"/><path d={qr.path} fill="black"/></svg>
   <div data-label-info="">
    <div data-item-name="">{row.name}</div>
    {row.category&&<span data-category="">{row.category}</span>}
    <div data-ref-caption="">Reference no.</div>
    <div data-label-code="">{row.code}</div>
   </div>
  </div>
  <div data-barcode-wrap="">
   <svg data-barcode="" viewBox={`0 0 ${bar.width} 40`} preserveAspectRatio="none" role="img" aria-label={`Code 128 barcode for ${row.code}`} shapeRendering="crispEdges"><rect width={bar.width} height={40} fill="white"/><path d={bar.path} fill="black"/></svg>
   <div data-barcode-text="">{row.code}</div>
  </div>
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
   const style=doc.createElement("style");style.textContent=fontFaces()+labelCss+printCss;doc.head.appendChild(style);
   doc.body.style.setProperty("--label-font",getComputedStyle(printArea.current.querySelector("[data-asset-label]")!).fontFamily);
   const printButton=doc.createElement("button");printButton.textContent="Print / Save as PDF";printButton.setAttribute("data-print-control","");
   const requestPrint=()=>{for(const row of chosen)recordActivity({action:"Print requested",module:"Inventory",recordId:row.id});popup.focus();popup.print();};
   printButton.addEventListener("click",requestPrint);
   const sheet=doc.importNode(printArea.current,true);
   sheet.querySelectorAll("img").forEach(img=>{img.src=new URL(metLogo.src,window.location.origin).href;});
   doc.body.append(printButton,sheet);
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
    <style>{labelCss}</style>
    <div ref={printArea} data-label-grid="" className={styles.grid}>{chosen.map(row=><AssetLabel key={row.id} row={row}/>)}</div>
    {!chosen.length&&<p>Select a record to preview its label.</p>}
    <p>Both codes contain only the permanent reference. No employee details or temporary preview URLs are encoded. Use Scan asset to look up the reference in this browser’s inventory.</p>
    {message&&<p role="status">{message}</p>}
   </section>
  </div>
 </Modal>;
}
