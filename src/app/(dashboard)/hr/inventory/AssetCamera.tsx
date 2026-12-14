"use client";
import {useEffect,useId,useRef,useState} from "react";
import styles from "./AssetManagementDialog.module.css";

type Scanner={start:(camera:{facingMode:string},config:{fps:number},success:(text:string)=>void,error:()=>void)=>Promise<unknown>;stop:()=>Promise<void>;clear:()=>void;scanFile:(file:File,showImage:boolean)=>Promise<string>};
type ScannerLib={Html5Qrcode:new(id:string,config:{formatsToSupport:number[];verbose:boolean;experimentalFeatures:{useBarCodeDetectorIfSupported:boolean}})=>Scanner;Html5QrcodeSupportedFormats:{QR_CODE:number;CODE_128:number}};
type Session={cancelled:boolean;scanner?:Scanner;started:boolean;result?:string;stopping?:Promise<void>};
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
async function release(session:Session){
 session.cancelled=true;
 if(!session.scanner||!session.started)return;
 if(!session.stopping)session.stopping=(async()=>{try{await session.scanner!.stop();}catch{/* Camera may already be stopped. */}try{session.scanner!.clear();}catch{/* Reader may be unmounted. */}})();
 await session.stopping;
}
export function AssetCamera({onDetected}:{onDetected:(code:string)=>void}){
 const id="asset-reader-"+useId().replace(/[^a-zA-Z0-9_-]/g,"");
 const active=useRef<Session|null>(null),mounted=useRef(false);
 const [status,setStatus]=useState(""),[running,setRunning]=useState(false),[busy,setBusy]=useState(false);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;if(active.current)void release(active.current);};},[]);
 async function stop(){
  const session=active.current;if(session)await release(session);
  if(mounted.current){active.current=null;setRunning(false);setBusy(false);}
 }
 async function start(){
  if(active.current||busy)return;
  if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){setStatus("Camera access requires a supported browser and HTTPS. Use a photo or manual reference instead.");return;}
  const session:Session={cancelled:false,started:false};active.current=session;setBusy(true);setStatus("Requesting camera access…");
  const finish=async(code:string)=>{await release(session);if(mounted.current&&active.current===session){active.current=null;setRunning(false);setBusy(false);setStatus("Code detected.");onDetected(code);}};
  try{
   const lib=await loadScanner();if(session.cancelled||!mounted.current)return;
   const scanner=new lib.Html5Qrcode(id,{formatsToSupport:[lib.Html5QrcodeSupportedFormats.QR_CODE,lib.Html5QrcodeSupportedFormats.CODE_128],verbose:false,experimentalFeatures:{useBarCodeDetectorIfSupported:false}});
   session.scanner=scanner;
   await scanner.start({facingMode:"environment"},{fps:8},code=>{
    if(session.cancelled||session.result)return;
    session.result=code;if(session.started)void finish(code);
   },()=>{});
   session.started=true;
   if(session.cancelled||!mounted.current){await release(session);return;}
   if(session.result){await finish(session.result);return;}
   setRunning(true);setBusy(false);setStatus("Aim the camera at the QR code or barcode.");
  }catch{
   await release(session);try{session.scanner?.clear();}catch{}
   if(mounted.current&&active.current===session){active.current=null;setBusy(false);setRunning(false);setStatus("Camera unavailable or permission denied. Allow access, use a photo, or enter the reference manually.");}
  }
 }
 async function photo(file:File){
  if(active.current||busy)return;
  if(!file.type.startsWith("image/")||file.size>15*1024*1024){setStatus("Choose an image up to 15 MB.");return;}
  const session:Session={cancelled:false,started:false};active.current=session;setBusy(true);setStatus("Reading photo locally…");
  try{
   const lib=await loadScanner();if(session.cancelled||!mounted.current)return;
   const scanner=new lib.Html5Qrcode(id,{formatsToSupport:[lib.Html5QrcodeSupportedFormats.QR_CODE,lib.Html5QrcodeSupportedFormats.CODE_128],verbose:false,experimentalFeatures:{useBarCodeDetectorIfSupported:false}});
   session.scanner=scanner;const code=await scanner.scanFile(file,false);
   if(mounted.current&&!session.cancelled){setStatus("Code detected.");onDetected(code);}
  }catch{if(mounted.current&&!session.cancelled)setStatus("No readable QR code or Code 128 barcode found. Try a clearer photo or enter the reference.");}
  finally{try{session.scanner?.clear();}catch{}if(mounted.current&&active.current===session){active.current=null;setBusy(false);}}
 }
 return <section className={styles.camera}><div className={styles.actions}><button type="button" className={styles.primary} disabled={running||busy} onClick={()=>void start()}>Start camera</button><button type="button" disabled={!running} onClick={()=>void stop()}>Stop camera</button><label className={styles.fileButton}>Scan photo<input aria-label="Scan label photo" type="file" accept="image/*" disabled={running||busy} onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void photo(file);}}/></label></div><div id={id} className={styles.reader}/><p role="status">{status||"Camera and photo processing stay on this device. No image is uploaded."}</p></section>;
}
