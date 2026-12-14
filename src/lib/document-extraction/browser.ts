import type {Box,SourceLine} from "./core";
type OCRLine={text:string;confidence?:number;bbox?:{x0:number;y0:number;x1:number;y1:number}};
type OCRWorker={recognize:(image:HTMLCanvasElement,options:object,output:object)=>Promise<{data:{text:string;confidence?:number;blocks?:{paragraphs?:{lines?:OCRLine[]}[]}[]}}> ;terminate:()=>Promise<unknown>};
type PDFItem={str:string;transform:number[];width:number;height:number;hasEOL?:boolean};
type PDFPage={getViewport:(o:{scale:number})=>{width:number;height:number;convertToViewportPoint:(x:number,y:number)=>number[]};getTextContent:()=>Promise<{items:unknown[]}>;render:(o:object)=>{promise:Promise<unknown>}};
type PDFDoc={numPages:number;getPage:(n:number)=>Promise<PDFPage>;destroy:()=>Promise<unknown>};
type PDFLib={GlobalWorkerOptions:{workerSrc:string};getDocument:(options:object)=>{promise:Promise<PDFDoc>;destroy:()=>Promise<unknown>}};
type Runtime=Window&{Tesseract?:{createWorker:(lang:string,oem:number,options:object)=>Promise<OCRWorker>};METScannerPDF?:PDFLib};
const runtime=()=>window as Runtime;
function asset(name:string){const base=window.location.pathname.startsWith("/met-portal/")?"/met-portal":"";return window.location.origin+base+"/scanner-assets/"+name;}
const loads=new Map<string,Promise<void>>();
function load(name:string,module=false):Promise<void>{
 if(!loads.has(name))loads.set(name,new Promise<void>((resolve,reject)=>{
  const s=document.createElement("script");s.src=asset(name);if(module)s.type="module";s.onload=()=>resolve();s.onerror=()=>{loads.delete(name);s.remove();reject(Error("Local scanner assets could not be loaded."));};document.head.append(s);
 }));
 return loads.get(name)!;
}
function abort(signal:AbortSignal){if(signal.aborted)throw new DOMException("Cancelled","AbortError");}
function interruptible<T>(promise:Promise<T>,signal:AbortSignal,ms=120000):Promise<T>{
 return new Promise((resolve,reject)=>{
  if(signal.aborted){reject(new DOMException("Cancelled","AbortError"));return;}
  const cleanup=()=>{clearTimeout(timer);signal.removeEventListener("abort",cancel);};
  const cancel=()=>{cleanup();reject(new DOMException("Cancelled","AbortError"));};
  const timer=setTimeout(()=>{cleanup();reject(Error("Local processing timed out. Try a clearer or smaller document."));},ms);
  signal.addEventListener("abort",cancel,{once:true});
  promise.then(v=>{cleanup();resolve(v);},e=>{cleanup();reject(e);});
 });
}
export type PagePreview={url:string;width:number;height:number};
export type ScanOutput={lines:SourceLine[];pages:PagePreview[];warnings:string[];provider:string};
function preview(canvas:HTMLCanvasElement):PagePreview{return {url:canvas.toDataURL("image/png"),width:canvas.width,height:canvas.height};}
function normalized(x:number,y:number,w:number,h:number,c:HTMLCanvasElement):Box{const clamp=(v:number)=>Math.max(0,Math.min(1,v));const l=clamp(x/c.width),t=clamp(y/c.height);return [l,t,Math.max(0,clamp((x+w)/c.width)-l),Math.max(0,clamp((y+h)/c.height)-t)];}
export function localOnlyUploadAllowed(){return typeof window!=="undefined"&&process.env.NODE_ENV==="development"&&["localhost","127.0.0.1","[::1]"].includes(window.location.hostname);}
export async function fingerprint(bytes:Uint8Array):Promise<string>{const digest=await crypto.subtle.digest("SHA-256",new Uint8Array(bytes));return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");}
export async function decodeImage(file:File):Promise<HTMLCanvasElement>{
 if(file.size>10*1024*1024||!["image/jpeg","image/png"].includes(file.type))throw Error("Use JPG or PNG up to 10 MB.");
 const head=new Uint8Array(await file.slice(0,8).arrayBuffer());
 if(!(head[0]===255&&head[1]===216)&&!(head[0]===137&&head[1]===80&&head[2]===78&&head[3]===71))throw Error("File does not match supported image format.");
 const bitmap=await createImageBitmap(file,{imageOrientation:"from-image"});try{if(bitmap.width*bitmap.height>40_000_000)throw Error("Image too large.");
 const c=document.createElement("canvas"),scale=Math.min(1,2200/Math.max(bitmap.width,bitmap.height));c.width=Math.round(bitmap.width*scale);c.height=Math.round(bitmap.height*scale);c.getContext("2d")!.drawImage(bitmap,0,0,c.width,c.height);return c;}finally{bitmap.close();}
}
export function rotate(canvas:HTMLCanvasElement):HTMLCanvasElement{const c=document.createElement("canvas");c.width=canvas.height;c.height=canvas.width;const ctx=c.getContext("2d")!;ctx.translate(c.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(canvas,0,0);return c;}
export function crop(canvas:HTMLCanvasElement,edges:{left:number;top:number;right:number;bottom:number}):HTMLCanvasElement{
 const x=Math.round(canvas.width*edges.left/100),y=Math.round(canvas.height*edges.top/100),w=canvas.width-x-Math.round(canvas.width*edges.right/100),h=canvas.height-y-Math.round(canvas.height*edges.bottom/100);
 if(w<100||h<100)throw Error("Crop would remove too much of the document.");
 const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d")!.drawImage(canvas,x,y,w,h,0,0,w,h);return c;
}
export function enhance(canvas:HTMLCanvasElement,deskew:number,contrast:number):HTMLCanvasElement{
 const c=document.createElement("canvas");c.width=canvas.width;c.height=canvas.height;const ctx=c.getContext("2d")!;ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);
 ctx.translate(c.width/2,c.height/2);ctx.rotate(Math.max(-8,Math.min(8,deskew))*Math.PI/180);ctx.filter="contrast("+Math.max(100,Math.min(180,contrast))+"%)";ctx.drawImage(canvas,-c.width/2,-c.height/2);return c;
}
export function quality(canvas:HTMLCanvasElement):string[]{
 const c=document.createElement("canvas");c.width=160;c.height=160;const ctx=c.getContext("2d")!;ctx.drawImage(canvas,0,0,160,160);const p=ctx.getImageData(0,0,160,160).data;
 let sum=0,edges=0,bright=0,dark=0,squares=0;for(let i=0;i<p.length;i+=4){const g=(p[i]+p[i+1]+p[i+2])/3;sum+=g;squares+=g*g;if(g>250)bright++;if(g<80)dark++;if(i>=4&&i%640!==0)edges+=Math.abs(g-(p[i-4]+p[i-3]+p[i-2])/3);}
 const n=p.length/4;const w:string[]=[];if(canvas.width<600||canvas.height<400)w.push("Low image resolution: small text may be unreadable.");if(sum/n<65)w.push("Image appears dark; retake with better lighting.");if(Math.sqrt(Math.max(0,squares/n-(sum/n)**2))<12)w.push("Low contrast suspected; improve lighting or adjust contrast.");if(bright/n>.98&&dark/n<.005)w.push("Almost blank or overexposed image; inspect for glare and retake.");if(edges/n<1.5)w.push("Low contrast or blur suspected; inspect and retake if necessary.");return w;
}
export async function scanImage(canvas:HTMLCanvasElement,signal:AbortSignal,progress:(s:string)=>void,page=1):Promise<ScanOutput>{
 abort(signal);progress("Loading local OCR engine");await interruptible(load("tesseract.min.js"),signal,30000);abort(signal);
 const t=runtime().Tesseract;if(!t)throw Error("Local OCR unavailable.");
 const creating=t.createWorker("eng",1,{workerPath:asset("worker.min.js"),corePath:asset(""),langPath:asset(""),cacheMethod:"none",workerBlobURL:false,logger:(m:{status:string})=>{if(!signal.aborted)progress(m.status);}});
 let worker:OCRWorker;
 try{worker=await interruptible(creating,signal);}catch(err){void creating.then(w=>w.terminate()).catch(()=>{});throw err;}
 let ended=false;const stop=()=>{if(!ended){ended=true;void worker.terminate().catch(()=>{});}};signal.addEventListener("abort",stop,{once:true});
 try{abort(signal);progress("Reading printed text");const {data}=await interruptible(worker.recognize(canvas,{}, {text:true,blocks:true}),signal);abort(signal);
 const lines:SourceLine[]=[];
 for(const block of data.blocks??[])for(const p of block.paragraphs??[])for(const l of p.lines??[]){const b=l.bbox;lines.push({text:l.text.trim(),page,source:"ocr",confidence:l.confidence,box:b?normalized(b.x0,b.y0,b.x1-b.x0,b.y1-b.y0,canvas):undefined});}
 if(!lines.length)for(const text of data.text.split(/\r?\n/).filter(Boolean))lines.push({text,page,source:"ocr"});
 return {lines,pages:[preview(canvas)],warnings:quality(canvas),provider:"Tesseract.js 6.0.1"};
 }finally{signal.removeEventListener("abort",stop);stop();}
}
export async function scanPdf(bytes:Uint8Array,signal:AbortSignal,progress:(s:string)=>void):Promise<ScanOutput>{
 abort(signal);if(bytes.byteLength>10*1024*1024||new TextDecoder().decode(bytes.slice(0,5))!=="%PDF-")throw Error("Use a valid PDF up to 10 MB.");
 progress("Loading local PDF engine");await interruptible(load("pdf-bridge.mjs",true),signal,30000);abort(signal);const pdf=runtime().METScannerPDF;if(!pdf)throw Error("Local PDF engine unavailable.");
 pdf.GlobalWorkerOptions.workerSrc=asset("pdf.worker.mjs");
 const loading=pdf.getDocument({data:bytes.slice(),isEvalSupported:false,cMapUrl:asset("cmaps/"),cMapPacked:true,standardFontDataUrl:asset("standard_fonts/"),useSystemFonts:true});
 const stop=()=>{void loading.destroy().catch(()=>{});};signal.addEventListener("abort",stop,{once:true});
 try{const doc=await interruptible(loading.promise,signal);abort(signal);if(doc.numPages>8)throw Error("Phase 1 supports up to eight pages.");
 const pages:PagePreview[]=[],lines:SourceLine[]=[],warnings:string[]=[];let usedOCR=false;
 for(let n=1;n<=doc.numPages;n++){abort(signal);progress("Reading PDF page "+n+" of "+doc.numPages);const p=await interruptible(doc.getPage(n),signal),v0=p.getViewport({scale:1}),v=p.getViewport({scale:Math.min(2,2000/Math.max(v0.width,v0.height))});
 const c=document.createElement("canvas");c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);await interruptible(p.render({canvasContext:c.getContext("2d"),viewport:v}).promise,signal);abort(signal);
 const content=await interruptible(p.getTextContent(),signal);const items=content.items.filter((i):i is PDFItem=>!!i&&typeof (i as PDFItem).str==="string");
 if(items.map(i=>i.str).join("").trim().length<15){usedOCR=true;const o=await scanImage(c,signal,progress,n);lines.push(...o.lines);warnings.push(...o.warnings);pages.push(...o.pages);}
 else{pages.push(preview(c));let text="",box:Box|undefined;
 for(const i of items){if(!i.str.trim()&&!i.hasEOL)continue;const pos=v.convertToViewportPoint(i.transform[4],i.transform[5]);const scale=v.width/v0.width;const b=normalized(pos[0],pos[1]-i.height*scale,i.width*scale,i.height*scale,c);
 if(box&&Math.abs(b[1]-box[1])>0.018&&text){lines.push({text:text.trim(),page:n,source:"pdf",box});text="";box=undefined;}
 text+=(text?" ":"")+i.str;if(!box)box=b;else{const x=Math.min(box[0],b[0]),y=Math.min(box[1],b[1]);box=[x,y,Math.max(box[0]+box[2],b[0]+b[2])-x,Math.max(box[1]+box[3],b[1]+b[3])-y];}
 if(i.hasEOL&&text){lines.push({text:text.trim(),page:n,source:"pdf",box});text="";box=undefined;}
 }if(text)lines.push({text:text.trim(),page:n,source:"pdf",box});}
 c.width=0;c.height=0;
 }return {lines,pages,warnings,provider:usedOCR?"PDF.js + Tesseract.js":"PDF.js 4.10.38"};
 }finally{signal.removeEventListener("abort",stop);await loading.destroy().catch(()=>{});}
}
