/* eslint-disable @typescript-eslint/no-require-imports */
const test=require("node:test");
const assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process");
const {mkdtempSync,rmSync}=require("node:fs");
const {tmpdir}=require("node:os");
const {join,resolve}=require("node:path");
const dir=mkdtempSync(join(tmpdir(),"met-quotation-images-"));
let lib;
try{
 execFileSync(process.execPath,[require.resolve("typescript/bin/tsc"),resolve("src/lib/quotation-images.ts"),"--target","ES2020","--module","commonjs","--strict","--skipLibCheck","--outDir",dir],{stdio:"inherit"});
 lib=require(join(dir,"quotation-images.js"));
}catch(error){rmSync(dir,{recursive:true,force:true});throw error;}
test.after(()=>rmSync(dir,{recursive:true,force:true}));
const photo=(id,included=true)=>({id,title:id,caption:"",included,name:id+".jpg",bytes:1024,width:400,height:300});
test("Old quotations have an empty optional gallery",()=>{assert.deepEqual(lib.printableImages(lib.emptyGallery),[]);});
test("Reorder metadata without mutating a saved quotation",()=>{const images=[photo("a"),photo("b"),photo("c")];assert.deepEqual(lib.moveImage(images,"b",-1).map(x=>x.id),["b","a","c"]);assert.deepEqual(images.map(x=>x.id),["a","b","c"]);assert.equal(lib.moveImage(images,"a",-1),images);assert.equal(lib.moveImage(images,"missing",1),images);});
test("Global and per-image exclusion retains metadata and ordering",()=>{const g={included:true,layout:"two",images:[photo("a"),photo("b",false),photo("c")]};assert.deepEqual(lib.printableImages(g).map(x=>x.id),["a","c"]);assert.deepEqual(lib.printableImages({...g,included:false}),[]);assert.equal(g.images.length,3);});
test("Full-page and two-column grouping preserve order including odd row",()=>{const images=[photo("a"),photo("b"),photo("c")];assert.deepEqual(lib.imageRows(images,"two").map(r=>r.map(x=>x.id)),[["a","b"],["c"]]);assert.deepEqual(lib.imageRows(images,"full").map(r=>r.map(x=>x.id)),[["a"],["b"],["c"]]);});
test("Server context cannot silently report successful local image storage",async()=>{if(typeof indexedDB==="undefined"){await assert.rejects(lib.storeImage("a",new Blob(["test"])),/unavailable/);}});
