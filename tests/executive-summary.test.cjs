/* eslint-disable @typescript-eslint/no-require-imports */
const test=require("node:test"),assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process"),{mkdtempSync,rmSync}=require("node:fs"),{tmpdir}=require("node:os"),{join,resolve}=require("node:path");
const dir=mkdtempSync(join(tmpdir(),"met-summary-"));let lib;
try{execFileSync(process.execPath,[require.resolve("typescript/bin/tsc"),resolve("src/lib/executive-summary.ts"),"--target","ES2020","--module","commonjs","--strict","--skipLibCheck","--outDir",dir],{stdio:"inherit"});lib=require(join(dir,"executive-summary.js"));}catch(e){rmSync(dir,{recursive:true,force:true});throw e;}
test.after(()=>rmSync(dir,{recursive:true,force:true}));

test("spend over, under and on budget",()=>{
  assert.deepEqual(lib.compare(100000,112500,"spend"),{variance:12500,percent:112.5,tone:"over",label:"Over budget"});
  assert.deepEqual(lib.compare(100000,42000,"spend"),{variance:-58000,percent:42,tone:"under",label:"Under budget"});
  assert.deepEqual(lib.compare(100000,100000,"spend"),{variance:0,percent:100,tone:"even",label:"On budget"});
});
test("revenue and completion use their own wording",()=>{
  assert.equal(lib.compare(50000,60000,"revenue").label,"Above plan");
  assert.equal(lib.compare(50000,10000,"revenue").label,"Below plan");
  assert.equal(lib.compare(8,5,"completion").label,"Behind");
  assert.equal(lib.compare(8,9,"completion").label,"Ahead");
  assert.equal(lib.compare(8,8,"completion").label,"On track");
});
test("no plan means no variance, never a division by zero",()=>{
  for(const plan of [null,0,-5,NaN]){
    assert.deepEqual(lib.compare(plan,1234,"spend"),{variance:null,percent:null,tone:"none",label:"No plan"});
    assert.equal(lib.remaining(plan,1234),null);
  }
});
test("money arithmetic does not drift",()=>{
  assert.equal(lib.sum([0.1,0.2]),0.3);
  assert.equal(lib.compare(0.3,0.1+0.2,"spend").variance,0);
  assert.equal(lib.compare(0.3,0.1+0.2,"spend").tone,"even");
  assert.equal(lib.roundMoney(0.1+0.2),0.3);
});
test("percent is one decimal",()=>{
  assert.equal(lib.compare(3,1,"spend").percent,33.3);
  assert.equal(lib.compare(3,2,"spend").percent,66.7);
});
test("remaining is plan minus actual and can go negative",()=>{
  assert.equal(lib.remaining(100000,42000),58000);
  assert.equal(lib.remaining(100000,112500),-12500);
});
test("progress fill is clamped to the track",()=>{
  assert.equal(lib.fill(42),42);
  assert.equal(lib.fill(250),100);
  assert.equal(lib.fill(-3),0);
  assert.equal(lib.fill(null),0);
});
test("signed values carry an explicit sign and a true minus",()=>{
  assert.equal(lib.signed(12500),"+PHP 12,500.00");
  assert.equal(lib.signed(-58000),"\u2212PHP 58,000.00");
  assert.equal(lib.signed(0),"PHP 0.00");
  assert.equal(lib.signed(0.001),"PHP 0.00");
  assert.equal(lib.signed(-3,lib.count),"\u22123");
});
test("formats follow the PHP convention used elsewhere",()=>{
  assert.equal(lib.php(1234567.8),"PHP 1,234,567.80");
  assert.equal(lib.count(1234),"1,234");
});
test("totals keep unplanned actuals in the actual and report them separately",()=>{
  const rows=[{plan:100000,actual:42000},{plan:50000,actual:17500},{plan:25000,actual:8000},{plan:null,actual:5000}];
  const t=lib.totals(rows);
  assert.equal(t.plan,175000);
  assert.equal(t.actual,72500);
  assert.equal(t.unplanned,5000);
  assert.equal(t.remaining,107500);
});
test("totals use a held-back remaining when the source supplies one",()=>{
  const t=lib.totals([{plan:100000,actual:42000,remaining:40000},{plan:50000,actual:17500}]);
  assert.equal(t.remaining,40000+32500);
});
test("totals with no plan at all report no plan or remaining",()=>{
  const t=lib.totals([{plan:null,actual:900},{plan:0,actual:100}]);
  assert.deepEqual(t,{plan:null,actual:1000,unplanned:1000,remaining:null});
  assert.deepEqual(lib.totals([]),{plan:null,actual:0,unplanned:0,remaining:null});
});

test("compact money for chart labels",()=>{
  assert.equal(lib.compact(850),"\u20B1850");
  assert.equal(lib.compact(1250),"\u20B11.3K");
  assert.equal(lib.compact(42000),"\u20B142K");
  assert.equal(lib.compact(1_250_000),"\u20B11.3M");
  assert.equal(lib.compact(2_000_000),"\u20B12M");
  assert.equal(lib.compact(-58000),"\u2212\u20B158K");
});
test("month series groups by month, sums in centavos, sorts, and skips bad dates",()=>{
  const s=lib.monthSeries([{date:"2026-12-03",value:0.1},{date:"2026-12-20",value:0.2},{date:"2026-11-30",value:50},{date:"",value:99},{date:"bad",value:5},{date:"2026-13-01",value:7}]);
  assert.deepEqual(s,[{period:"2026-11",value:50},{period:"2026-12",value:0.3}]);
  assert.deepEqual(lib.monthSeries([]),[]);
});
test("trend compares the latest month with the one before",()=>{
  assert.deepEqual(lib.trend([{value:100},{value:125}]),{change:25,percent:25,direction:"up"});
  assert.deepEqual(lib.trend([{value:200},{value:150}]),{change:-50,percent:-25,direction:"down"});
  assert.deepEqual(lib.trend([{value:80},{value:80}]),{change:0,percent:0,direction:"flat"});
  assert.deepEqual(lib.trend([{value:0},{value:80}]),{change:80,percent:null,direction:"up"});
  assert.deepEqual(lib.trend([{value:5}]),{change:null,percent:null,direction:"none"});
  assert.deepEqual(lib.trend([]),{change:null,percent:null,direction:"none"});
});
test("shares add up to at most 100 and ignore negative parts",()=>{
  const s=lib.shares([{key:"a",value:42000},{key:"b",value:25500},{key:"c",value:0}],175000);
  assert.deepEqual(s.map(x=>x.percent),[24,14.6,0]);
  const thirds=lib.shares([{key:"a",value:1},{key:"b",value:1},{key:"c",value:1}]);
  assert.ok(thirds.reduce((n,x)=>n+x.percent,0)<=100);
  assert.deepEqual(lib.shares([{key:"a",value:-5},{key:"b",value:NaN}]).map(x=>x.percent),[0,0]);
  assert.deepEqual(lib.shares([{key:"a",value:200}],100).map(x=>x.percent),[100]);
});
test("bullet geometry: plan region, actual bar and overshoot",()=>{
  assert.deepEqual(lib.bullet(100,42),{planAt:80,actualAt:33.6,overAt:null});
  assert.deepEqual(lib.bullet(100,100),{planAt:80,actualAt:80,overAt:null});
  assert.deepEqual(lib.bullet(100,125),{planAt:80,actualAt:100,overAt:80});
  const over=lib.bullet(100,300);assert.equal(over.actualAt,100);assert.equal(over.planAt,33.3);assert.equal(over.overAt,33.3);
  assert.deepEqual(lib.bullet(null,50),{planAt:null,actualAt:100,overAt:null});
  assert.deepEqual(lib.bullet(0,0),{planAt:null,actualAt:0,overAt:null});
  assert.deepEqual(lib.bullet(100,-5),{planAt:80,actualAt:0,overAt:null});
});

test("bullet without a plan is sized against the largest actual in the list",()=>{
  assert.equal(lib.bullet(null,50,200).actualAt,25);
  assert.equal(lib.bullet(null,200,200).actualAt,100);
  assert.equal(lib.bullet(null,300,200).actualAt,100);
  assert.equal(lib.bullet(null,0,200).actualAt,0);
});
test("share of a whole can exceed 100 for the whole itself, never divides by zero",()=>{
  assert.equal(lib.shareOf(121000,175225),69.1);
  assert.equal(lib.shareOf(75500,175225),43.1);
  assert.equal(lib.shareOf(5,0),0);
  assert.equal(lib.shareOf(NaN,10),0);
});

test("month names for chart labels",()=>{
  assert.equal(lib.monthName("2026-11"),"Nov");
  assert.equal(lib.monthName("2026-01-15"),"Jan");
  assert.equal(lib.monthName("2026-12",true),"Dec 2026");
  assert.equal(lib.monthName("2026-13"),"2026-13");
  assert.equal(lib.monthName("All periods"),"All periods");
});
