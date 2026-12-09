/* eslint-disable @typescript-eslint/no-require-imports */
const test=require("node:test");
const assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process");
const {mkdtempSync,rmSync}=require("node:fs");
const {tmpdir}=require("node:os");
const {join,resolve}=require("node:path");
const dir=mkdtempSync(join(tmpdir(),"met-quotation-schema-"));
let lib;
try{
 execFileSync(process.execPath,[require.resolve("typescript/bin/tsc"),resolve("src/lib/quotation-schema.ts"),"--target","ES2020","--module","commonjs","--strict","--skipLibCheck","--outDir",dir],{stdio:"inherit"});
 lib=require(join(dir,"quotation-schema.js"));
}catch(error){rmSync(dir,{recursive:true,force:true});throw error;}
test.after(()=>rmSync(dir,{recursive:true,force:true}));
const row=(id,values,groups={})=>({id,values,groups});
test("Six MET sample schemas and legacy schemas",()=>{for(const service of ["tour","ticketing","insurance","immigration","transport","voucher","education","accommodation"])assert.ok(lib.schemaFor(service));assert.ok(!lib.schemaFor("voucher").fields.some(f=>f.key==="bankNumber"||f.key==="currency"));assert.ok(lib.schemaFor("ticketing").groups.some(g=>g.key==="fares"));});
test("Reusable presets exclude personal and transaction details, preserve benefit groups",()=>{const d={values:{currency:"PHP",pax:"4",company:"private",bankNumber:"private",preparer:"private"},groups:{plans:[row("a",{name:"Domestic",premium:"264"},{benefitGroups:[row("g",{name:"Medical"},{benefits:[row("b",{name:"Emergency",limit:"Actual cost"})]})]})]}};const p=lib.reusableData(d,lib.schemaFor("insurance"));assert.deepEqual(p.values,{currency:"PHP"});assert.equal(p.groups.plans[0].values.premium,undefined);assert.equal(p.groups.plans[0].groups.benefitGroups[0].groups.benefits[0].values.limit,"Actual cost");});
test("Visa total uses applicant count and all base service rates; excludes optional charges",()=>{const d={values:{},groups:{applicants:[row("1",{}),row("2",{}),row("3",{}),row("4",{})],visaServices:[row("v",{rate:"250000"})],extras:[row("x",{amount:"2500"})]}};assert.equal(lib.immigrationTotal(d),1000000);assert.equal(lib.immigrationTotal({...d,groups:{...d.groups,visaServices:[row("v",{rate:""})]}}),null);assert.equal(lib.reusableData(d,lib.schemaFor("immigration")).groups.applicants,undefined);});
test("Reject invalid rate and inconsistent installment split",()=>{const d={values:{pax:"1.5"},groups:{fares:[row("f",{rate:"-20"})]}};assert.equal(lib.serviceErrors(d,lib.schemaFor("ticketing")).length,2);assert.ok(lib.serviceErrors({values:{},groups:{payments:[row("a",{percent:"70"}),row("b",{percent:"20"})]}},lib.schemaFor("immigration")).some(s=>s.includes("100%")));});
