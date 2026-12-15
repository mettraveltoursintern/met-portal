"use client";
import {useEffect,useId,useRef,useState} from "react";
import {captureConstraints,canRetryCapture,focusAndZoom,clampZoom,cameraControlConstraints,readerTracks,stopTracks,type ZoomRange} from "@/lib/inventory/camera.mjs";
import styles from "./AssetManagementDialog.module.css";

type Scanner={start:(camera:string|{facingMode:string},config:{fps:number;videoConstraints?:MediaTrackConstraints},success:(text:string)=>void,error:()=>void)=>Promise<unknown>;stop:()=>Promise<void>;clear:()=>void;scanFile:(file:File,showImage:boolean)=>Promise<string>};
type ScannerLib={Html5Qrcode:new(id:string,config:{formatsToSupport:number[];verbose:boolean;experimentalFeatures:{useBarCodeDetectorIfSupported:boolean}})=>Scanner;Html5QrcodeSupportedFormats:{QR_CODE:number;CODE_128:number}};
type Session={cancelled:boolean;dismissed:boolean;mode:"camera"|"photo";reader:HTMLDivElement;scanner?:Scanner;started:boolean;result?:string;stopping?:Promise<void>;track?:MediaStreamTrack;focus:boolean;zoom:number|null;controlsBusy?:boolean;settled?:boolean};
let loading:Promise<ScannerLib>|null=null;
function loadScanner(){
 const get=()=> (window as Window&{__Html5QrcodeLibrary__?:ScannerLib}).__Html5QrcodeLibrary__;
 const loaded=get();if(loaded?.Html5Qrcode)return Promise.resolve(loaded);
 if(loading)return loading;
 loading=new Promise<ScannerLib>((resolve,reject)=>{
  const script=document.createElement("script");
  const prefix=location.pathname.startsWith("/met-portal/")?"/met-portal":"";
  script.src=prefix+"/vendor/inventory/html5-qrcode.min.js";
  script.onload=()=>{const lib=get();if(lib?.Html5Qrcode)resolve(lib);else{script.remove();reject(Error("Scanner library failed to initialize."));}};
  script.onerror=()=>{script.remove();reject(Error("Scanner library could not load."));};
  document.head.appendChild(script);
 }).catch(error=>{loading=null;throw error;});
 return loading;
}
function makeScanner(lib:ScannerLib,id:string){
 return new lib.Html5Qrcode(id,{formatsToSupport:[lib.Html5QrcodeSupportedFormats.QR_CODE,lib.Html5QrcodeSupportedFormats.CODE_128],verbose:false,experimentalFeatures:{useBarCodeDetectorIfSupported:false}});
}
async function release(session:Session){
 session.cancelled=true;
 if(!session.started){
  // A pending permission request cannot be aborted reliably on iOS.
  // The start handler will release the stream immediately if it resolves later.
  stopTracks(readerTracks(session.reader));return;
 }
 if(!session.stopping)session.stopping=(async()=>{
  const tracks=readerTracks(session.reader);
  if(session.track&&!tracks.includes(session.track))tracks.push(session.track);
  try{await session.scanner?.stop();}catch{/* Fall back to stopping captured tracks. */}
  finally{stopTracks(tracks);stopTracks(readerTracks(session.reader));try{session.scanner?.clear();}catch{/* Reader may be unmounted. */}}
 })();
 await session.stopping;
}
export function AssetCamera({onDetected}:{onDetected:(code:string)=>void}){
 const id="asset-reader-"+useId().replace(/[^a-zA-Z0-9_-]/g,"");
 const active=useRef<Session|null>(null),mounted=useRef(false),reader=useRef<HTMLDivElement>(null);
 const [status,setStatus]=useState(""),[running,setRunning]=useState(false),[busy,setBusy]=useState(false),[starting,setStarting]=useState(false);
 const [devices,setDevices]=useState<MediaDeviceInfo[]>([]),[deviceId,setDeviceId]=useState("");
 const [resolution,setResolution]=useState(""),[zoomRange,setZoomRange]=useState<ZoomRange|null>(null),[zoom,setZoom]=useState(1),[adjusting,setAdjusting]=useState(false);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;if(active.current){active.current.dismissed=true;void release(active.current);}};},[]);
 const live=(s:Session)=>mounted.current&&active.current===s&&!s.cancelled;
 function reset(s:Session){
  if(mounted.current&&active.current===s){active.current=null;setRunning(false);setBusy(false);setStarting(false);setZoomRange(null);setResolution("");setAdjusting(false);}
 }
 async function stop(){
  const s=active.current;if(!s||s.mode!=="camera")return;
  s.dismissed=true;setRunning(false);setBusy(true);setStarting(false);
  setStatus(s.started?"Stopping camera…":"Camera start cancelled. Dismiss any open permission prompt.");
  await release(s);
  if(s.started||s.settled){reset(s);if(mounted.current)setStatus("Camera stopped.");}
 }
 async function start(){
  if(active.current||busy)return;
  if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){setStatus("Camera access requires a supported browser and HTTPS. Use a photo or manual reference instead.");return;}
  const element=reader.current;
  // html5-qrcode measures the empty container before inserting its video.
  // It must be laid out, not display:none.
  if(!element||element.clientWidth<1){setStatus("Camera preview is not visible. Reopen Scan asset and try again, or use a photo.");return;}
  const s:Session={cancelled:false,dismissed:false,mode:"camera",reader:element,started:false,focus:false,zoom:null};active.current=s;
  setBusy(true);setStarting(true);setStatus("Requesting camera access…");setResolution("");setZoomRange(null);
  const finish=async(code:string)=>{
   await release(s);
   if(mounted.current&&active.current===s&&!s.dismissed){reset(s);setStatus("Code detected.");onDetected(code);}
  };
  const success=(code:string)=>{if(!live(s)||s.result)return;s.result=code;if(s.started)void finish(code);};
  try{
   const lib=await loadScanner();if(!live(s))return;
   const selected=deviceId||{facingMode:"environment"};
   const begin=async(enhanced:boolean)=>{
    s.scanner=makeScanner(lib,id);
    await s.scanner.start(selected,{fps:8,videoConstraints:captureConstraints(deviceId,enhanced)},success,()=>{});
    s.started=true;
   };
   try{await begin(true);}catch(error){
    stopTracks(readerTracks(element));try{s.scanner?.clear();}catch{}
    if(!live(s)||!canRetryCapture(error))throw error;
    await begin(false);
   }
   if(!live(s)){await release(s);return;}
   if(s.result){await finish(s.result);return;}
   setRunning(true);setBusy(false);setStarting(false);setStatus("Aim at the whole QR code or barcode. Move back until it is sharp, then move slowly closer. Stop and try another camera if needed.");
   // Enumerate only after the user grants camera access. Device labels stay local.
   void navigator.mediaDevices.enumerateDevices?.().then(list=>{if(live(s))setDevices(list.filter(d=>d.kind==="videoinput"&&d.deviceId));}).catch(()=>{});
   const track=readerTracks(element).find(t=>t.kind==="video");
   s.track=track;
   if(track){
    const report=()=>{if(!live(s))return;const info=track.getSettings?.();setResolution(info?.width&&info?.height?info.width+" × "+info.height:"");};
    try{
     report();
     const controls=focusAndZoom(track.getCapabilities?.());
     if(controls.zoom){setZoomRange(controls.zoom);const current=clampZoom(Number((track.getSettings() as MediaTrackSettings&{zoom?:number}).zoom??1),controls.zoom);if(current!==null){setZoom(current);s.zoom=current;}}
     if(controls.focus){
      s.controlsBusy=true;setAdjusting(true);
      try{await track.applyConstraints(cameraControlConstraints(track.getConstraints(),true,s.zoom));s.focus=true;}catch{/* Optional camera control; scanning continues. */}
      finally{s.controlsBusy=false;if(live(s)){setAdjusting(false);report();}}
     }
    }catch{/* Older browsers may not expose camera capabilities. */}
   }
  }catch{
   s.result=undefined;await release(s);try{s.scanner?.clear();}catch{}
   if(mounted.current&&active.current===s&&!s.dismissed)setStatus("Camera unavailable or permission denied. Allow access, choose another camera, use a photo, or enter the reference manually.");
  }finally{
   s.settled=true;
   // A successful callback owns lookup and cleanup; do not race it while focus is being applied.
   if(s.cancelled&&active.current===s&&(s.dismissed||!s.result)){await release(s);reset(s);if(mounted.current&&s.dismissed)setStatus("Camera stopped.");}
  }
 }
 async function applyZoom(){
  const s=active.current;
  if(!s||!live(s)||!s.track||s.controlsBusy||!zoomRange)return;
  const value=clampZoom(zoom,zoomRange);if(value===null)return;
  s.controlsBusy=true;setAdjusting(true);
  try{await s.track.applyConstraints(cameraControlConstraints(s.track.getConstraints(),s.focus,value));if(live(s)){s.zoom=value;setStatus("Zoom applied. Keep the entire code visible and in focus.");}}
  catch{if(live(s))setStatus("This camera could not apply zoom. Try moving the phone or choosing another camera.");}
  finally{s.controlsBusy=false;if(live(s))setAdjusting(false);}
 }
 async function photo(file:File){
  if(active.current||busy)return;
  if(!file.type.startsWith("image/")||file.size>15*1024*1024){setStatus("Choose an image up to 15 MB.");return;}
  const element=reader.current;if(!element)return;
  const s:Session={cancelled:false,dismissed:false,mode:"photo",reader:element,started:false,focus:false,zoom:null};active.current=s;setBusy(true);setStatus("Reading photo locally…");
  try{
   const lib=await loadScanner();if(!live(s))return;
   s.scanner=makeScanner(lib,id);
   const code=await s.scanner.scanFile(file,false);
   if(live(s)){setStatus("Code detected.");onDetected(code);}
  }catch{if(live(s))setStatus("No readable QR code or Code 128 barcode found. Try a clearer photo or enter the reference.");}
  finally{try{s.scanner?.clear();}catch{}reset(s);}
 }
 return <section className={styles.camera}>
  <div className={styles.actions}><button type="button" className={styles.primary} disabled={running||busy} onClick={()=>void start()}>Start camera</button><button type="button" disabled={!running&&!starting} onClick={()=>void stop()}>Stop camera</button><label className={styles.fileButton}>Scan photo<input aria-label="Scan label photo" type="file" accept="image/*" disabled={running||busy} onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void photo(file);}}/></label></div>
  {devices.length>0&&<label className={styles.cameraChoice}>Camera<select value={deviceId} disabled={running||busy} onChange={e=>setDeviceId(e.target.value)}><option value="">Automatic rear camera</option>{devices.map((d,i)=><option value={d.deviceId} key={d.deviceId}>{d.label||"Camera "+(i+1)}</option>)}</select><small>To switch lenses, stop the camera, select another option, then start again.</small></label>}
  <div className={styles.readerFrame}><div ref={reader} id={id} className={styles.reader}/>{running&&<div className={styles.scanGuide} aria-hidden="true"/>}</div>
  {running&&resolution&&<p>Camera resolution: {resolution} pixels (reported by device).</p>}
  {running&&zoomRange&&<div className={styles.zoom}><label>Zoom ({zoom.toFixed(1)}×)<input type="range" min={zoomRange.min} max={zoomRange.max} step={zoomRange.step} value={zoom} disabled={adjusting} onChange={e=>setZoom(Number(e.target.value))}/></label><button type="button" disabled={adjusting} onClick={()=>void applyZoom()}>Apply zoom</button></div>}
  <p role="status">{status||"Camera and photo processing stay on this device. No image is uploaded."}</p>
 </section>;
}
