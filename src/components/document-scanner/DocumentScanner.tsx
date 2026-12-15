"use client";
import {useEffect,useRef,useState,type ChangeEvent} from "react";
import {ScanLine,Camera,Upload,RotateCw,FileText,CheckCircle2,AlertTriangle} from "lucide-react";
import {Modal} from "@/components/ui/Modal";
import {Select} from "@/components/ui/Select";
import {TimeInput} from "@/components/data/TimeInput";
import {CURRENCY_LABELS} from "@/lib/form-options";
import {dateKeys,documentTypes,extract,validation,receiptWarnings,confirm,type DocumentType,type ExtractionResult,type ConfirmedExtraction} from "@/lib/document-extraction/core";
import {sampleImage,samplePdf} from "@/lib/document-extraction/fixtures";
import {scanImage,scanPdf,decodeImage,rotate,crop,enhance,quality,fingerprint,localOnlyUploadAllowed,type ScanOutput} from "@/lib/document-extraction/browser";
import styles from "./DocumentScanner.module.css";
import toolbar from "@/components/data/Toolbar.module.css";
import {ScannerBenchmark} from "./ScannerBenchmark";
import { DateInput } from "@/components/ui/DateInput";
const labels:Record<DocumentType,string>={resume:"CV / resume",clearance:"Employee clearance",passport:"Passport (TD3)",identity_card:"Identification card",receipt:"Receipt / invoice"};
type Source={kind:"image";canvas:HTMLCanvasElement;originalHash?:string;originalCanvas?:HTMLCanvasElement}|{kind:"pdf";bytes:Uint8Array;originalHash?:string};
const noCrop={left:0,top:0,right:0,bottom:0};
/* Fields that hold long text take the full row; related fields (date and time, currency and amounts) sit side by side. */
const wideKeys=new Set(["education","employment","certifications","skills","lineItems","address"]);
const moneyKeys=new Set(["subtotal","discount","tax","total","cash","change"]);
const SEX_MARKERS:Record<string,string>={M:"M \u2014 Male",F:"F \u2014 Female",X:"X \u2014 Unspecified","<":"< \u2014 Not specified"};

/** Each extracted value gets the control that fits it. The value stays text, so what was read is never altered. */
function FieldControl({f,onFocus,onChange}:{f:ExtractionResult["fields"][number];onFocus:()=>void;onChange:(v:string)=>void}){
 const v=f.value??"";
 const empty="Unavailable";
 if(dateKeys.has(f.key)&&(!v||/^\d{4}-\d{2}-\d{2}$/.test(v)))return <DateInput value={v} onFocus={onFocus} onChange={e=>onChange(e.target.value)}/>;
 if(f.key==="transactionTime")return <TimeInput format="24h" value={v} placeholder={empty} onFocus={onFocus} onChange={onChange}/>;
 if(f.key==="currency"){const codes=Object.keys(CURRENCY_LABELS);return <div onFocusCapture={onFocus}><Select value={v} onChange={e=>onChange(e.target.value)}><option value="">{empty}</option>{(v&&!codes.includes(v)?[...codes,v]:codes).map(c=><option key={c} value={c}>{CURRENCY_LABELS[c]??c}</option>)}</Select></div>;}
 if(f.key==="sex"){const markers=Object.keys(SEX_MARKERS);return <div onFocusCapture={onFocus}><Select value={v} onChange={e=>onChange(e.target.value)}><option value="">{empty}</option>{(v&&!markers.includes(v)?[...markers,v]:markers).map(m=><option key={m} value={m}>{SEX_MARKERS[m]??m}</option>)}</Select></div>;}
 if(f.key==="address"||["education","employment","certifications","skills","lineItems"].includes(f.key))return <textarea rows={f.key==="address"?2:3} value={v} maxLength={6000} onFocus={onFocus} onChange={e=>onChange(e.target.value)} placeholder={f.key==="address"?empty:"Unavailable (one entry per line)"}/>;
 const kind=f.key==="email"?{type:"email",inputMode:"email" as const}:f.key==="phone"?{type:"tel",inputMode:"tel" as const}:moneyKeys.has(f.key)?{type:"text",inputMode:"decimal" as const}:{type:"text",inputMode:undefined};
 return <input {...kind} value={v} maxLength={2000} onFocus={onFocus} onChange={e=>onChange(e.target.value)} placeholder={empty}/>;
}

export function DocumentScanner({initialType="receipt",onClose,onConfirmed}:{initialType?:DocumentType;onClose:()=>void;onConfirmed?:(value:ConfirmedExtraction)=>void}){
 const [type,setType]=useState(initialType),[source,setSource]=useState<Source|null>(null),[thumb,setThumb]=useState(""),[stage,setStage]=useState<"capture"|"processing"|"review"|"confirmed">("capture");
 const [output,setOutput]=useState<ScanOutput|null>(null),[result,setResult]=useState<ExtractionResult|null>(null),[message,setMessage]=useState(""),[progress,setProgress]=useState(""),[selected,setSelected]=useState(""),[page,setPage]=useState(1),[ack,setAck]=useState(false),[confirmed,setConfirmed]=useState<ConfirmedExtraction|null>(null),[hash,setHash]=useState<string|null>(null),[localAccepted,setLocalAccepted]=useState(false),[edges,setEdges]=useState(noCrop),[deskew,setDeskew]=useState(0),[contrast,setContrast]=useState(100),[zoom,setZoom]=useState(100);
 const controller=useRef<AbortController|null>(null),seen=useRef(new Set<string>()),fileInput=useRef<HTMLInputElement>(null),cameraInput=useRef<HTMLInputElement>(null),job=useRef(0);
 useEffect(()=>()=>{job.current++;controller.current?.abort();},[]);
 const local=localOnlyUploadAllowed();
 function reset(){job.current++;controller.current?.abort();controller.current=null;setStage("capture");setSource(null);setThumb("");setResult(null);setOutput(null);setConfirmed(null);setMessage("");setAck(false);setSelected("");setHash(null);setProgress("");setEdges(noCrop);setDeskew(0);setContrast(100);setZoom(100);}
 function selectSample(kind:"image"|"pdf"){reset();if(kind==="image"){const c=sampleImage(type);setSource({kind,canvas:c,originalCanvas:c});setThumb(c.toDataURL());}else setSource({kind,bytes:samplePdf(type)});}
 async function readFile(f:File){if(!local||!localAccepted)return;reset();const token=job.current;try{if(f.size>10*1024*1024)throw Error("Maximum file size is 10 MB.");const bytes=new Uint8Array(await f.arrayBuffer());const originalHash=await fingerprint(bytes);if(job.current!==token)return;if(f.type==="application/pdf"){if(new TextDecoder().decode(bytes.slice(0,5))!=="%PDF-")throw Error("Invalid PDF header.");setSource({kind:"pdf",bytes,originalHash});}else{const c=await decodeImage(f);if(job.current===token){setSource({kind:"image",canvas:c,originalHash,originalCanvas:c});setThumb(c.toDataURL());}}}catch(err){if(job.current===token)setMessage(err instanceof Error?err.message:"Unable to read file.");}}
 function pick(e:ChangeEvent<HTMLInputElement>){const f=e.target.files?.[0];e.target.value="";if(f)void readFile(f);}
 async function run(){if(!source)return;const token=++job.current;const aborter=new AbortController();controller.current=aborter;setStage("processing");setProgress("Preparing document");setMessage("");setAck(false);
 try{const bytes=source.kind==="pdf"?source.bytes:new TextEncoder().encode((source.originalCanvas??source.canvas).toDataURL());const fp=source.originalHash??await fingerprint(bytes);if(job.current!==token)return;setHash(fp);
 const o=source.kind==="pdf"?await scanPdf(source.bytes,aborter.signal,s=>{if(job.current===token)setProgress(s);},type):await scanImage(source.canvas,aborter.signal,s=>{if(job.current===token)setProgress(s);},1,type);
 if(job.current!==token||aborter.signal.aborted)return;
 const r=extract(type,o.lines);if(type==="receipt"&&seen.current.has(fp))r.warnings.push("Same source fingerprint already scanned in this session. Verify possible duplicate.");seen.current.add(fp);
 r.warnings.push(...o.warnings);setOutput(o);setResult(r);setPage(1);setStage("review");
 }catch(err){if(job.current!==token||aborter.signal.aborted)return;setMessage(err instanceof Error?err.message:"Extraction failed. Retry or enter values manually.");setStage("capture");}finally{if(job.current===token)controller.current=null;}}
 function manual(){setResult(extract(type,[]));setOutput(source?.kind==="image"?{lines:[],pages:[{url:source.canvas.toDataURL(),width:source.canvas.width,height:source.canvas.height}],warnings:[],provider:"Manual"}:null);setAck(false);setStage("review");}
 function edit(key:string,value:string){setResult(r=>r?{...r,fields:r.fields.map(f=>f.key===key?{...f,value:value||null,source:"manual",reviewed:false,suggestion:undefined}:f)}:r);setAck(false);}
 function mark(key:string,checked:boolean){setResult(r=>r?{...r,fields:r.fields.map(f=>f.key===key?{...f,reviewed:checked}:f)}:r);setAck(false);}
 function focus(key:string){setSelected(key);const evidence=result?.fields.find(f=>f.key===key)?.evidence[0];if(evidence)setPage(evidence.page);}
 function finish(){if(!result)return;const c=confirm(result,ack,hash);if(c){setConfirmed(c);setStage("confirmed");onConfirmed?.(c);}}
 const issues=result?validation(result):[],warn=result?[...result.warnings,...receiptWarnings(result)]:[];
 const current=output?.pages[page-1],evidence=result?.fields.find(f=>f.key===selected)?.evidence.filter(l=>l.page===page&&l.box)??[];
 return <Modal title="Scan document" subtitle="Local OCR quality update · synthetic documents only" size="xl" icon={<ScanLine size={20}/>} onClose={onClose}>
 <div className={styles.stack}>
 <p className={styles.notice}><strong>Development preview.</strong> All extraction is local to this browser. No document is saved, sent to an AI provider or applied to MET records. Use fictional examples only.</p>
 <ol className={styles.steps}>{["Add document","Extract","Review"].map((s,i)=><li key={s} data-active={i===(stage==="capture"?0:stage==="processing"?1:2)}>{i+1}. {s}</li>)}</ol>
 {stage==="capture"&&<><label>Document type<Select value={type} onChange={e=>{reset();setType(e.target.value as DocumentType);}}>{documentTypes.map(t=><option key={t} value={t}>{labels[t]}</option>)}</Select></label>
 <div className={styles.capture}><FileText size={30}/><h3>Choose a synthetic document</h3><p>Use the actual OCR engine on a generated image, or read embedded text from a generated PDF.</p><div className={styles.actions}><button onClick={()=>selectSample("image")}>Sample image</button><button onClick={()=>selectSample("pdf")}>Sample PDF</button></div></div>
 {local&&<div className={styles.panel} onDragOver={e=>{if(localAccepted)e.preventDefault();}} onDrop={e=>{e.preventDefault();if(localAccepted&&e.dataTransfer.files[0])void readFile(e.dataTransfer.files[0]);}}><label className={styles.check}><input type="checkbox" checked={localAccepted} onChange={e=>setLocalAccepted(e.target.checked)}/> I will use only synthetic documents.</label><p>Drag a synthetic file here or use the controls below.</p><p>Place the entire page on a flat surface, avoid glare, hold the camera steady and tap to focus. Retake if text is soft or clipped.</p><div className={styles.actions}><button disabled={!localAccepted} onClick={()=>fileInput.current?.click()}><Upload size={16}/> Upload</button><button disabled={!localAccepted} onClick={()=>cameraInput.current?.click()}><Camera size={16}/> Camera</button></div><input hidden ref={fileInput} type="file" accept="image/jpeg,image/png,application/pdf" onChange={pick}/><input hidden ref={cameraInput} type="file" accept="image/jpeg,image/png" capture="environment" onChange={pick}/></div>}
 {source&&<div className={styles.panel}>{thumb?<><img className={styles.thumbnail} src={thumb} alt="Selected synthetic document"/><button onClick={()=>{if(source.kind==="image"){const c=rotate(source.canvas);setSource({...source,canvas:c});setThumb(c.toDataURL());setEdges(noCrop);}}}><RotateCw size={15}/> Rotate</button>{source.kind==="image"&&<details><summary>Crop processing image</summary><div className={styles.cropGrid}>{(Object.keys(edges) as (keyof typeof edges)[]).map(k=><label key={k}>{k[0].toUpperCase()+k.slice(1)} (%)<input type="number" min={0} max={40} value={edges[k]} onChange={e=>setEdges(old=>({...old,[k]:Math.max(0,Math.min(40,Number(e.target.value)||0))}))}/></label>)}</div><button onClick={()=>{try{const c=crop(source.canvas,edges);setSource({...source,canvas:c});setThumb(c.toDataURL());setEdges(noCrop);setMessage("");}catch(err){setMessage(err instanceof Error?err.message:"Crop failed.");}}}>Apply crop</button></details>}{source.kind==="image"&&<details><summary>Deskew and contrast</summary><label>Deskew angle ({deskew}°)<input type="range" min={-8} max={8} step={0.5} value={deskew} onChange={e=>setDeskew(Number(e.target.value))}/></label><label>Contrast ({contrast}%)<input type="range" min={100} max={180} step={5} value={contrast} onChange={e=>setContrast(Number(e.target.value))}/></label><div className={styles.actions}><button onClick={()=>{const c=enhance(source.canvas,deskew,contrast);setSource({...source,canvas:c});setThumb(c.toDataURL());setDeskew(0);setContrast(100);}}>Apply enhancement</button><button onClick={()=>{const c=source.originalCanvas??source.canvas;setSource({...source,canvas:c});setThumb(c.toDataURL());setDeskew(0);setContrast(100);setEdges(noCrop);}}>Restore original processing image</button></div></details>}{source.kind==="image"&&quality(source.canvas).map(w=><p key={w} className={styles.warning}>{w}</p>)}</>:<p>Sample / selected PDF ready for local processing.</p>}</div>}
 {message&&<p role="alert" className={styles.warning}>{message}</p>}<div className={styles.actions}><button onClick={reset}>Reset</button><button onClick={manual}>Enter manually</button><button className={styles.primary} disabled={!source} onClick={()=>void run()}>Extract information</button></div></>}
 {stage==="processing"&&<div className={styles.capture} role="status" aria-live="polite"><div className={styles.spinner}/><h3>Processing locally</h3><p>{progress||"Preparing document"}</p><button onClick={reset}>Cancel</button></div>}
 {stage==="review"&&result&&<><div className={styles.reviewHeader}><div><h3>Review extracted information</h3><p>{output?.provider??"Manual entry"} · {result.fields.filter(f=>f.reviewed).length}/{result.fields.length} fields reviewed</p></div><button onClick={reset}>Start over</button></div>
 {warn.map((w,i)=><p key={i} className={styles.warning}><AlertTriangle size={15}/>{w}</p>)}
 <div className={styles.reviewGrid}><div className={styles.preview}><h3>Source preview</h3>{current?<><div className={styles.pageControl}><button disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page} of {output?.pages.length}</span><button disabled={page>=(output?.pages.length??1)} onClick={()=>setPage(p=>p+1)}>Next</button></div><label>Source zoom ({zoom}%)<input type="range" min={100} max={250} step={25} value={zoom} onChange={e=>setZoom(Number(e.target.value))}/></label><div className={styles.zoomScroll}><div className={styles.imageWrap} style={{width:zoom+"%"}}><img src={current.url} alt={"Synthetic source page "+page}/>{evidence.map((l,i)=>{const b=l.box!;return <span key={i} className={styles.highlight} style={{left:(b[0]*100)+"%",top:(b[1]*100)+"%",width:(b[2]*100)+"%",height:(b[3]*100)+"%"}}/>;})}</div></div></>:<p>No source preview. Enter only fictional values.</p>}</div>
 <div className={styles.fields}>{result.fields.map(f=><div key={f.key} className={`${styles.field} ${wideKeys.has(f.key)?styles.wide:""}`} data-selected={selected===f.key}><label>{f.label}{f.required?" *":""}{<FieldControl f={f} onFocus={()=>focus(f.key)} onChange={v=>edit(f.key,v)}/>}</label><div className={styles.meta}><span>{f.source==="manual"?"Manual":f.source==="ocr"?(f.confidence!==null?"Raw OCR confidence "+Math.round(f.confidence)+"%":"OCR · confidence unavailable"):"PDF text"}{f.warnings.length?" · Review needed":""}</span>{f.evidence.length>0&&<button onClick={()=>focus(f.key)}>Show source</button>}</div>{f.rawValue!==null&&(f.source==="manual"||f.suggestion)&&<small>Originally extracted: {f.rawValue}</small>}{f.suggestion&&<div className={styles.panel}><small>{f.suggestion.reason}</small><p>Candidate: {f.suggestion.value}</p><button type="button" onClick={()=>edit(f.key,f.suggestion!.value)}>Use candidate (review required)</button></div>}{f.warnings.map(w=><small className={styles.warning} key={w}>{w}</small>)}<label className={styles.check}><input type="checkbox" checked={f.reviewed} onChange={e=>mark(f.key,e.target.checked)}/> Reviewed {f.value?"against source":"or unavailable"}</label></div>)}</div></div>
 {issues.map(w=><p className={styles.warning} key={w}>{w}</p>)}<label className={styles.check}><input type="checkbox" checked={ack} onChange={e=>setAck(e.target.checked)}/> I reviewed every field and acknowledge the warnings. This is synthetic information only.</label><div className={styles.actions}><button onClick={reset}>Discard</button><button className={styles.primary} disabled={!ack||issues.length>0||result.fields.some(f=>!f.reviewed)} onClick={finish}>Confirm information</button></div></>}
 {stage==="confirmed"&&confirmed&&<div className={styles.capture}><CheckCircle2 size={36}/><h3>Information confirmed</h3><p>{labels[confirmed.documentType]} · {Object.values(confirmed.confirmedValues).filter(Boolean).length} populated fields.</p><p>No business record was created. The confirmed result exists only in this session.</p><div className={styles.actions}><button onClick={reset}>Scan another</button><button className={styles.primary} onClick={onClose}>Done</button></div></div>}
 </div></Modal>;
}
export function ScannerDemoLauncher() {
  const [open, setOpen] = useState(false);
  const [benchmark, setBenchmark] = useState(false);

  return <>
    <div className={styles.launcher}>
      <div className={styles.launcherIntro}>
        <span className={styles.launcherIcon} aria-hidden="true"><ScanLine size={20} /></span>
        <div>
          <h2 className={styles.launcherTitle}>Document scanning</h2>
          <p className={styles.launcherHint}>Try scanning a sample document to see what the scanner can extract.</p>
        </div>
      </div>
      <div className={styles.launcherActions} role="group" aria-label="Document scanning">
        <button type="button" className={toolbar.primary} onClick={() => setOpen(true)}>
          Try document scanner
        </button>
        <button type="button" className={toolbar.subtle} onClick={() => setBenchmark(true)}>
          Synthetic benchmark
        </button>
      </div>
    </div>
    {benchmark && <ScannerBenchmark onClose={() => setBenchmark(false)} />}
    {open && <DocumentScanner onClose={() => setOpen(false)} />}
  </>;
}
