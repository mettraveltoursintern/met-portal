/* eslint-disable @typescript-eslint/no-require-imports -- Node CommonJS test harness compiles the TypeScript engine in a temporary folder. */
const test=require("node:test");
const assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process");
const {mkdtempSync,rmSync}=require("node:fs");
const {tmpdir}=require("node:os");
const {join,resolve}=require("node:path");
// Compile the actual pure engine using the installed project TypeScript.
// No new dependencies or Next build required.
const dir=mkdtempSync(join(tmpdir(),"met-pricing-"));
let e;
try{
 execFileSync(process.execPath,[require.resolve("typescript/bin/tsc"),resolve("src/lib/pricing/engine.ts"),"--target","ES2020","--module","commonjs","--strict","--skipLibCheck","--outDir",dir],{stdio:"inherit"});
 e=require(join(dir,"engine.js"));
}catch(error){rmSync(dir,{recursive:true,force:true});throw error;}
test.after(()=>rmSync(dir,{recursive:true,force:true}));
const item=(id,category,qty,unitCost,markupPct)=>({id:String(id),category,description:"Fictional cost item "+id,qty,unitCost,markupPct});
const phpItems=[item(1,"accommodations",100,499,.15),item(2,"tours",1,12000,.15),item(3,"tours",1,5000,.15)];
const usdRows=[[25,550,.05],[25,110,.05],[12,45,.05],[25,18,.05],[25,35,.05],[40,160,.05],[20,140,.05],[13,220,.05],[26,150,.10],[25,15,.10],[25,65,.15],[25,95,.05],[25,75,.05],[25,85,.05],[7,250,.10],[1,480,.15],[2,750,.15],[1,1100,.15],[3,700,.15],[1,520,.15],[25,40,.25],[25,30,.25],[25,18,.20],[25,12,.20],[1,300,.10]];
const categories=["flights","accommodations","tours","transport","extras"];
const usdItems=usdRows.map(([q,c,m],i)=>item(i+1,categories[Math.floor(i/5)],q,c,m));
const base={currency:"PHP",pax:100,fxUsdPhp:1,taxServicePct:.17,marginFloor:.12,items:phpItems};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+" != "+b);
test("Domestic workbook example: 100 pax",()=>{const r=e.computeQuote(base);close(r.grand.totalCost,66900);close(r.grand.totalSelling,76935);close(r.grand.grossProfit,10035);close(r.grand.effectiveMarkup,.15);close(r.grand.grossMargin,10035/76935);close(r.php.perPaxSelling,769.35);close(r.perPaxSellingWithTaxPhp,900.14);close(r.totalSellingWithTaxPhp,90013.95);assert.equal(r.compliance.passed,true);});
test("Corrected USD workbook example: 25 pax, no duplicate extras",()=>{const r=e.computeQuote({...base,currency:"USD",pax:25,fxUsdPhp:64.2155,items:usdItems});close(r.grand.totalCost,52950);close(r.grand.totalSelling,57108.75);close(r.grand.grossProfit,4158.75);close(r.grand.grossMargin,4158.75/57108.75);close(r.php.totalCost,3400210.73);close(r.php.totalSelling,3667266.94);close(r.php.perPaxCost,136008.43);close(r.php.perPaxSelling,146690.68);close(r.perPaxSellingWithTaxPhp,171628.10);close(r.totalSellingWithTaxPhp,4290702.32);assert.equal(r.compliance.passed,false);});
test("Round unit first; positive and negative halfway, scientific notation",()=>{assert.equal(e.round2(1.005),1.01);assert.equal(e.round2(-1.005),-1.01);assert.equal(e.round2(1e-7),0);const r=e.computeLine(item(1,"flights",3,1.005,0));close(r.unitSellingPrice,1.01);close(r.totalSellingPrice,3.03);});
test("Floor takes precedence over 14% and 18% tiers",()=>{assert.equal(e.complianceFor(.15,.18).passed,false);assert.equal(e.complianceFor(.19,.20).passed,false);assert.equal(e.complianceFor(.18,.18).tier,"EXCELLENT");assert.equal(e.complianceFor(.12,.12).passed,true);assert.equal(e.complianceFor(null,0).passed,false);});
test("Tax multiplier and currency rules",()=>{const r=e.computeQuote({...base,fxUsdPhp:64,taxServicePct:.20});close(r.php.totalSelling,76935);close(r.perPaxSellingWithTaxPhp,923.22);});
test("Reject invalid / incomplete inputs, duplicate IDs and bookings",()=>{for(const patch of [{pax:0},{pax:1.5},{pax:Infinity},{currency:"USD",fxUsdPhp:0},{currency:"USD",fxUsdPhp:NaN},{taxServicePct:-.1},{marginFloor:1},{items:[]},{items:[{...phpItems[0],qty:null}]},{items:[{...phpItems[0],unitCost:null}]},{items:[{...phpItems[0],unitCost:-1}]},{items:[{...phpItems[0],markupPct:Infinity}]},{items:[phpItems[0],phpItems[0]]},{items:[{...phpItems[0],bookingId:"x"},{...phpItems[1],bookingId:"x"}]}])assert.throws(()=>e.computeQuote({...base,...patch}));});
test("Zero cost / selling does not falsely pass compliance",()=>{const r=e.computeQuote({...base,items:[item(1,"extras",1,0,.2)],marginFloor:0});assert.equal(r.grand.grossMargin,null);assert.equal(r.compliance.passed,false);});
test("Payment schedule reconciles cents; date math uses UTC calendar days",()=>{const s=e.paymentSchedule(100.01,"2027-03-01","2026-12-07");assert.equal(s[1].due,"2027-01-15");assert.equal(s[2].due,"2027-02-09");assert.equal(s.reduce((n,x)=>n+Math.round(x.amount*100),0),10001);assert.throws(()=>e.paymentSchedule(100,"2027-02-30","2026-12-07"));assert.throws(()=>e.paymentSchedule(100,"2027-03-01","2027-03-02"));});
