import {extract} from "./core";
import {type Fixture,type Score,score} from "./benchmark";
import {scanImage,scanPdf} from "./browser";
import {textPdf} from "./fixtures";
export function renderFixture(f:Fixture):HTMLCanvasElement{
 const c=document.createElement("canvas");c.width=1500;c.height=Math.max(900,150+f.lines.length*42);
 const ctx=c.getContext("2d")!;ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle=f.condition==="low_contrast"?"#a0a0a0":"#151515";ctx.font="28px "+(f.id.endsWith("2")?"serif":"monospace");
 if(f.condition==="skew"){ctx.translate(35,-25);ctx.rotate(.035);}
 if(f.condition==="blur")ctx.filter="blur(2.2px)";
 f.lines.forEach((line,i)=>ctx.fillText(line,48,60+i*42));ctx.resetTransform();ctx.filter="none";
 if(f.condition==="glare"){const g=ctx.createRadialGradient(740,300,10,740,300,440);g.addColorStop(0,"rgba(255,255,255,.96)");g.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=g;ctx.fillRect(0,0,c.width,c.height);}
 return c;
}
// True raster-only PDF: embed JPEG in a PDF image XObject, not hidden text.
export function rasterPdf(canvas:HTMLCanvasElement):Uint8Array{
 const jpg=Uint8Array.from(atob(canvas.toDataURL("image/jpeg",.85).split(",")[1]),c=>c.charCodeAt(0));
 const enc=new TextEncoder(),parts:Uint8Array[]=[];let len=0;const offsets=[0];
 const put=(x:string|Uint8Array)=>{const b=typeof x==="string"?enc.encode(x):x;parts.push(b);len+=b.length;};
 const obj=(n:number,body:string)=>{offsets[n]=len;put(n+" 0 obj\n"+body+"\nendobj\n");};
 put("%PDF-1.4\n");obj(1,"<< /Type /Catalog /Pages 2 0 R >>");obj(2,"<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
 const w=612,h=Math.round(w*canvas.height/canvas.width);
 obj(3,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+w+" "+h+"] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>");
 offsets[4]=len;put("4 0 obj\n<< /Type /XObject /Subtype /Image /Width "+canvas.width+" /Height "+canvas.height+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+jpg.length+" >>\nstream\n");put(jpg);put("\nendstream\nendobj\n");
 const stream="q "+w+" 0 0 "+h+" 0 0 cm /Im0 Do Q";obj(5,"<< /Length "+stream.length+" >>\nstream\n"+stream+"\nendstream");
 const xref=len;put("xref\n0 6\n0000000000 65535 f \n"+offsets.slice(1).map(o=>String(o).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n");
 const out=new Uint8Array(len);let p=0;for(const part of parts){out.set(part,p);p+=part.length;}return out;
}
export async function runFixture(f:Fixture,signal:AbortSignal,progress:(s:string)=>void):Promise<Score>{
 const start=performance.now();let canvas:HTMLCanvasElement|undefined;
 try{
  if(signal.aborted)throw new DOMException("Cancelled","AbortError");
  if(f.format!=="native_pdf")canvas=renderFixture(f);
  const o=f.format==="image"?await scanImage(canvas!,signal,progress,1,f.type):await scanPdf(f.format==="native_pdf"?textPdf(f.lines):rasterPdf(canvas!),signal,progress,f.type);
  const result=extract(f.type,o.lines);return score(f,result,performance.now()-start);
 }catch(err){if(signal.aborted)throw err;return score(f,extract(f.type,[]),performance.now()-start,err instanceof Error?err.message:"Scan failed");}
 finally{if(canvas){canvas.width=0;canvas.height=0;}}
}
