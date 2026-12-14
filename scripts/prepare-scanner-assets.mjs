// Exact npm distributions fetched at build time, never from a runtime CDN.
// Isolate from application's npm lock and do not run third-party lifecycle scripts.
import {execFileSync} from "node:child_process";
import {mkdtempSync,mkdirSync,copyFileSync,readdirSync,cpSync,rmSync,writeFileSync,existsSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
const out=resolve("public/scanner-assets"); const temp=mkdtempSync(join(tmpdir(),"met-scanner-"));
const specs=["tesseract.js@6.0.1","tesseract.js-core@6.0.0","@tesseract.js-data/eng@1.0.0","pdfjs-dist@4.10.38"];
try{
 rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
 for(const [i,spec] of specs.entries()){
  const dir=join(temp,String(i));mkdirSync(dir);
  const info=JSON.parse(execFileSync("npm",["pack",spec,"--ignore-scripts","--json","--pack-destination",dir],{encoding:"utf8",maxBuffer:8*1024*1024}))[0];
  execFileSync("tar",["-xzf",join(dir,info.filename),"-C",dir]);const pkg=join(dir,"package");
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
