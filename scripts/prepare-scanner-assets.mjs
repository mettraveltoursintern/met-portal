// Exact npm distributions fetched at build time, never from a runtime CDN.
// Isolate from application's npm lock and do not run third-party lifecycle scripts.
import {execFileSync} from "node:child_process";
import {mkdtempSync,mkdirSync,copyFileSync,readdirSync,cpSync,rmSync,writeFileSync,existsSync} from "node:fs";
import {tmpdir} from "node:os";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {join,resolve} from "node:path";
const out=resolve("public/scanner-assets"); const temp=mkdtempSync(join(tmpdir(),"met-scanner-"));
const specs=["tesseract.js@6.0.1","tesseract.js-core@6.0.0","@tesseract.js-data/eng@1.0.0","pdfjs-dist@4.10.38"];
// Archive integrity observed in initial successful Vercel build.
const integrities=[
 "sha512-/sPvMvrCtgxnNRCjbTYbr7BRu0yfWDsMZQ2a/T5aN/L1t8wUQN6tTWv6p6FwzpoEBA0jrN2UD2SX4QQFRdoDbA==",
 "sha512-1Qncm/9oKM7xgrQXZXNB+NRh19qiXGhxlrR8EwFbK5SaUbPZnS5OMtP/ghtqfd23hsr1ZvZbZjeuAGcMxd/ooA==",
 "sha512-mbTumm6KQPUHyzTPQaF3ObXYnx0SqqfV2nabqFVQBwD6Kl7PhGSLSzOlfFTWy0P3BjghaSKA2W9GB19Jk+ZcTg==",
 "sha512-/Y3fcFrXEAsMjJXeL9J8+ZG9U01LbuWaYypvDW2ycW1jL269L3js3DVBjDJ0Up9Np1uqDXsDrRihHANhZOlwdQ=="
];
try{
 rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
 for(const [i,spec] of specs.entries()){
  const dir=join(temp,String(i));mkdirSync(dir);
  const info=JSON.parse(execFileSync("npm",["pack",spec,"--ignore-scripts","--json","--pack-destination",dir],{encoding:"utf8",maxBuffer:8*1024*1024}))[0];
  const archive=join(dir,info.filename);
  const digest="sha512-"+createHash("sha512").update(readFileSync(archive)).digest("base64");
  if(digest!==integrities[i]||info.integrity!==integrities[i])throw Error("Scanner archive integrity mismatch: "+spec);
  execFileSync("tar",["-xzf",archive,"-C",dir]);const pkg=join(dir,"package");
  const copy=(src,dest=src)=>copyFileSync(join(pkg,src),join(out,dest));
  if(i===0){copy("dist/tesseract.min.js","tesseract.min.js");copy("dist/worker.min.js","worker.min.js");}
  if(i===1){for(const name of readdirSync(pkg).filter(n=>/^tesseract-core.*\.wasm(?:\.js)?$/.test(n)))copy(name);}
  if(i===2)copy("4.0.0_best_int/eng.traineddata.gz","eng.traineddata.gz");
  if(i===3){copy("build/pdf.mjs","pdf.mjs");copy("build/pdf.worker.mjs","pdf.worker.mjs");for(const name of ["cmaps","standard_fonts","wasm"])if(existsSync(join(pkg,name)))cpSync(join(pkg,name),join(out,name),{recursive:true});}
  for(const license of readdirSync(pkg).filter(n=>/^licen[cs]e|^notice/i.test(n)))if(!license.includes("/"))copy(license,"license-"+i+"-"+license);
  console.log("Scanner asset:",spec,info.integrity);
 }
 writeFileSync(join(out,"pdf-bridge.mjs"),'import * as pdf from "./pdf.mjs"; window.METScannerPDF = pdf;\n');
 writeFileSync(join(out,"versions.txt"),specs.join("\n")+"\n");
}finally{rmSync(temp,{recursive:true,force:true});}
