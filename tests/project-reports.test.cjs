/* eslint-disable @typescript-eslint/no-require-imports */
const test=require("node:test"),assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process"),{mkdtempSync,rmSync}=require("node:fs"),{tmpdir}=require("node:os"),{join,resolve}=require("node:path");
const dir=mkdtempSync(join(tmpdir(),"met-project-report-"));
execFileSync(process.execPath,[require.resolve("typescript/bin/tsc"),resolve("src/lib/project-management/report-exports.ts"),"--target","ES2021","--module","commonjs","--strict","--skipLibCheck","--outDir",dir],{stdio:"inherit"});
const m=require(join(dir,"model.js")),r=require(join(dir,"reports.js")),ex=require(join(dir,"report-exports.js"));
test.after(()=>rmSync(dir,{recursive:true,force:true}));
const make=(w=m.seedWorkspace(),f=r.emptyFilters)=>r.buildReport(w,f,[],[],"test",new Date("2026-12-14T01:00:00Z"));
test("current scope and immutable snapshot",()=>{const w=m.seedWorkspace(),s=make(w);assert.equal(s.stats.total,8);assert.equal(s.stats.done,2);assert.equal(s.stats.overdue,1);assert.equal(s.stats.progress,39);w.tasks[0].title="Changed";assert.notEqual(s.rows[0].title,"Changed");assert.equal(make(w,{...r.emptyFilters,project:"demo-event"}).stats.total,4);});
test("period includes completions outside planned dates, rejects reversed range",()=>{const s=make(m.seedWorkspace(),{...r.emptyFilters,from:"2026-12-14",to:"2026-12-14"});assert.ok(s.rows.some(x=>x.code==="T-001"));assert.throws(()=>make(m.seedWorkspace(),{...r.emptyFilters,from:"2026-12-20",to:"2026-12-01"}));});
test("exports use OOXML ZIP and escape markup",()=>{const s=make();s.rows[0].title="<script>& =1+1";for(const b of [ex.wordBytes(s),ex.excelBytes(s)]){assert.equal(Buffer.from(b).readUInt32LE(0),0x04034b50);assert.ok(Buffer.from(b).includes(Buffer.from("&lt;script&gt;&amp; =1+1")));}assert.ok(!ex.printHtml(s).includes("<script>"));});
