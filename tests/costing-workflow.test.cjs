/* eslint-disable @typescript-eslint/no-require-imports -- compile pure TypeScript helpers for Node tests. */
const test=require("node:test");
const assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process");
const {mkdtempSync,rmSync}=require("node:fs");
const {tmpdir}=require("node:os");
const {join,resolve}=require("node:path");
const dir=mkdtempSync(join(tmpdir(),"met-costing-workflow-"));
let workflow;
try{
 execFileSync(process.execPath,[require.resolve("typescript/bin/tsc"),resolve("src/lib/pricing/workflow.ts"),"--target","ES2020","--module","commonjs","--strict","--skipLibCheck","--outDir",dir],{stdio:"inherit"});
 workflow=require(join(dir,"workflow.js"));
}catch(error){rmSync(dir,{recursive:true,force:true});throw error;}
test.after(()=>rmSync(dir,{recursive:true,force:true}));
test("Category-specific unit bases",()=>{assert.ok(workflow.UNIT_BASES.flights.includes("Per ticket"));assert.ok(!workflow.UNIT_BASES.flights.includes("Per night"));assert.ok(workflow.UNIT_BASES.accommodations.includes("Per room-night"));assert.ok(workflow.UNIT_BASES.transport.includes("Per vehicle"));});
test("Quantity warnings are advisory and recognize per-person costs",()=>{const row={category:"flights",qty:"10",unitBasis:"Per ticket"};assert.ok(workflow.quantityWarning(row,1));assert.equal(workflow.quantityWarning(row,10),null);assert.equal(workflow.quantityWarning(row,NaN),null);assert.equal(workflow.quantityWarning({...row,bookingId:"booking"},1),null);assert.equal(workflow.quantityWarning({...row,category:"accommodations",unitBasis:"Per room-night"},1),null);assert.ok(workflow.quantityWarning({...row,category:"tours",unitBasis:"Per person"},20));});
test("Save validation covers metadata and engine errors without adding pricing rules",()=>{const input={name:"",client:"",currency:"USD",fxNote:"",errors:["Passenger count must be a positive whole number (up to 1,000,000).","Item 1: Description required."],selling:null,itemIds:["a"]};assert.deepEqual(workflow.saveIssues(input).map(x=>x.field),["costing-name","costing-client","costing-fx-note","costing-pax","costing-item-a-name"]);assert.equal(workflow.saveIssues({...input,name:"Demo",client:"Client",fxNote:"Source",errors:[],selling:1}).length,0);assert.equal(workflow.saveIssues({...input,name:"Demo",client:"Client",fxNote:"Source",errors:[],selling:0}).length,1);});
