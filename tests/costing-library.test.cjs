/* eslint-disable @typescript-eslint/no-require-imports -- compile the pure TypeScript helper for Node tests. */
const test=require("node:test");
const assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process");
const {mkdtempSync,rmSync}=require("node:fs");
const {tmpdir}=require("node:os");
const {join,resolve}=require("node:path");
const dir=mkdtempSync(join(tmpdir(),"met-costing-library-"));
let lib;
try{
 execFileSync(process.execPath,[require.resolve("typescript/bin/tsc"),resolve("src/lib/pricing/library.ts"),"--target","ES2020","--module","commonjs","--strict","--skipLibCheck","--outDir",dir],{stdio:"inherit"});
 lib=require(join(dir,"library.js"));
}catch(error){rmSync(dir,{recursive:true,force:true});throw error;}
test.after(()=>rmSync(dir,{recursive:true,force:true}));
const vendors=[{id:"hotel",name:"Demo Hotel",category:"Hotels & Resorts",status:"Active"},{id:"multi",name:"Demo Travel",category:"Other Services",serviceCategories:"accommodations,tours,transport",status:"Active"},{id:"air",name:"Demo Air",category:"Airlines",status:"Active"},{id:"old",name:"Old Hotel",category:"Hotel",status:"Inactive"}];
test("Legacy category aliases and multi-service suppliers",()=>{assert.equal(lib.serviceCategory("Transport & Transfers"),"transport");assert.equal(lib.serviceCategory("Other Services"),null);assert.deepEqual(lib.supportedCategories(vendors[1]),["accommodations","tours","transport"]);assert.deepEqual(lib.matchingSuppliers(vendors,"accommodations").map(v=>v.id),["hotel","multi"]);assert.deepEqual(lib.matchingSuppliers(vendors,"tours").map(v=>v.id),["multi"]);});
test("Explicit categories take precedence and deduplicate",()=>{assert.deepEqual(lib.supportedCategories({id:"x",category:"Airlines",serviceCategories:"tours,tours,unknown"}),["tours"]);});
test("Reusable structures omit transaction data",()=>{const p=lib.reusableLine({category:"accommodations",description:" Hotel ",details:"Twin",unitBasis:"Per night",vendorId:"hotel",markup:"",qty:"3",unitCost:"500",bookingId:"secret",manualSupplier:"manual",sourceNote:"private"});assert.deepEqual(p,{category:"accommodations",description:"Hotel",details:"Twin",unitBasis:"Per night",vendorId:"hotel",markup:""});const d=lib.materializePreset(p,"b2b",vendors);assert.equal(d.qty,"");assert.equal(d.unitCost,"");assert.equal(d.bookingId,"");assert.equal(d.markup,"15");assert.equal(d.vendorId,"hotel");assert.equal(lib.materializePreset({...p,vendorId:"air",markup:"0"},"fit",vendors).vendorId,"");assert.equal(lib.materializePreset({...p,markup:"0"},"fit",vendors).markup,"0");});
test("Preset validation",()=>{assert.ok(lib.lineError(lib.emptyPresetLine()));assert.ok(lib.lineError({...lib.emptyPresetLine(),description:"Test",markup:"-1"}));assert.equal(lib.lineError({...lib.emptyPresetLine(),description:"Test",markup:"0"}),undefined);assert.ok(lib.templateError({name:"Test",packageName:"Test",currency:"PHP",items:[]}));});
