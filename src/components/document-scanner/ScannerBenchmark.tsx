"use client";
import {useEffect,useRef,useState} from "react";
import {Modal} from "@/components/ui/Modal";
import {Select} from "@/components/ui/Select";
import {corpus,corpusVersion,parserBenchmark,summarize,type Score} from "@/lib/document-extraction/benchmark";
import {runFixture} from "@/lib/document-extraction/benchmark-browser";
import styles from "./DocumentScanner.module.css";
export function ScannerBenchmark({onClose}:{onClose:()=>void}){
 const [mode,setMode]=useState<"smoke"|"held_out"|"all">("smoke"),[scores,setScores]=useState<Score[]>([]),[kind,setKind]=useState<"parser_only"|"actual_browser">("parser_only"),[busy,setBusy]=useState(false),[status,setStatus]=useState("Not run"),[planned,setPlanned]=useState(0),[complete,setComplete]=useState(false);
 const controller=useRef<AbortController|null>(null);
 useEffect(()=>()=>controller.current?.abort(),[]);
 function parser(){setScores(parserBenchmark());setKind("parser_only");setPlanned(corpus.length);setComplete(true);setStatus("Parser-only benchmark finished; OCR not measured.");}
 async function run(){
  const ac=new AbortController();controller.current=ac;setBusy(true);setScores([]);setKind("actual_browser");setComplete(false);
  const selected=mode==="smoke"?["receipt","passport","resume","identity_card","clearance"].map((t,i)=>corpus.find(f=>f.type===t&&f.format===(["native_pdf","image","scanned_pdf"] as const)[i%3]&&f.condition==="clean")!):mode==="held_out"?corpus.filter(f=>f.split==="held_out"):corpus;
  setPlanned(selected.length);const results:Score[]=[];
  try{for(const f of selected){if(ac.signal.aborted)break;setStatus("Scanning "+f.id+" ("+f.format+")");const r=await runFixture(f,ac.signal,s=>{if(!ac.signal.aborted)setStatus(f.id+": "+s);});if(ac.signal.aborted)break;results.push(r);setScores([...results]);}setComplete(results.length===selected.length);setStatus(ac.signal.aborted?"Cancelled; partial results only.":"Finished.");}
  catch{setStatus(ac.signal.aborted?"Cancelled; partial results only.":"Run interrupted; partial results only.");}finally{controller.current=null;setBusy(false);}
 }
 const total=summarize(scores);
 function download(){const payload={corpusVersion,kind,complete,planned,environment:navigator.userAgent,summary:total,scores};const u=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=u;a.download="met-scanner-"+kind+"-"+corpusVersion+".json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 const percent=(a:number,b:number)=>b?(a/b*100).toFixed(1)+"%":"—";
 return <Modal title="Synthetic scanner benchmark" subtitle={corpusVersion+" · Local only"} size="xl" onClose={onClose}>
 <div className={styles.stack}><p className={styles.notice}>150 fictional documents. Parser-only tests supplied text, not OCR. Actual browser mode renders documents and uses the same OCR/PDF engine as the scanner. No human corrections count. A complete run can be computationally intensive; cancel at any time.</p>
 <div className={styles.actions}><button disabled={busy} onClick={parser}>Run parser-only benchmark</button><label>Browser test scope<Select disabled={busy} value={mode} onChange={e=>setMode(e.target.value as typeof mode)}><option value="smoke">5-document smoke test</option><option value="held_out">Held-out subset</option><option value="all">All 150 documents</option></Select></label><button className={styles.primary} disabled={busy} aria-busy={busy} onClick={()=>void run()}>{busy?"Running browser benchmark…":"Run actual browser benchmark"}</button>{busy&&<button onClick={()=>controller.current?.abort()}>Cancel run</button>}</div>
 <p role="status" aria-live="polite">{status} · {scores.length}/{planned}</p>{planned>0&&<progress max={planned} value={scores.length} style={{width:"100%"}}/>}
 {scores.length>0&&<><h3>{kind==="parser_only"?"Parser-only results":"Actual browser results"} {complete?"":"(partial)"}</h3><p>Overall fields: {total.correct}/{total.tested} ({percent(total.correct,total.tested)}) · Critical fields: {total.criticalCorrect}/{total.criticalTested} ({percent(total.criticalCorrect,total.criticalTested)}) · Missing values preserved: {total.missingPreserved}/{total.missingExpected} · Failed scans: {total.failures}</p><p>Receipt total/currency: {total.receiptTotalCurrencyCorrect}/{total.receiptTotalCurrencyTested} · MRZ false passes: {total.mrzFalsePass}/{total.mrzTampered} deliberately tampered fixtures · MRZ unrecognized: {total.mrzUnrecognized}</p>
 <p>Median {Math.round(total.medianMs)} ms · p95 {Math.round(total.p95Ms)} ms · Review gate blocked {total.confirmationBlocked}/{total.documents} unreviewed results.</p>
 <div style={{overflowX:"auto"}}><table className={styles.benchTable}><thead><tr><th>Document type / subset</th><th>Documents</th><th>Critical fields</th><th>All fields</th><th>Failed</th></tr></thead><tbody>{(["resume","clearance","passport","identity_card","receipt"] as const).flatMap(t=>["clean held-out","all observed"].map(subset=>{const s=summarize(scores.filter(r=>r.type===t&&(subset!=="clean held-out"||(r.condition==="clean"&&r.split==="held_out"))));return <tr key={t+subset}><td>{t.replace("_"," ")} / {subset}</td><td>{s.documents}</td><td>{s.criticalCorrect}/{s.criticalTested} ({percent(s.criticalCorrect,s.criticalTested)})</td><td>{s.correct}/{s.tested}</td><td>{s.failures}</td></tr>;}))}</tbody></table></div>
 <button onClick={download}>Download {complete?"results":"partial results"} JSON</button></>}
 </div></Modal>;
}
