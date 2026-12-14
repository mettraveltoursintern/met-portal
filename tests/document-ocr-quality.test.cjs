const test=require("node:test"),assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process"),{mkdtempSync,rmSync}=require("node:fs"),{tmpdir}=require("node:os"),{join,resolve}=require("node:path");
const dir=mkdtempSync(join(tmpdir(),"met-ocr-quality-"));
execFileSync(process.execPath,[require.resolve("typescript/bin/tsc"),...["core","fixtures","ocr-quality"].map(x=>resolve("src/lib/document-extraction/"+x+".ts")),"--target","ES2021","--module","commonjs","--strict","--skipLibCheck","--outDir",dir]);
const c=require(join(dir,"core.js")),q=require(join(dir,"ocr-quality.js")),f=require(join(dir,"fixtures.js"));
test.after(()=>rmSync(dir,{recursive:true,force:true}));
const line=(text,extra={})=>({text,page:1,source:"ocr",...extra});
const [a,b]=f.fixtureLines.passport.slice(-2);
const field=(r,key)=>r.fields.find(x=>x.key===key);
test("email spacing suggestion is explicit and malformed email cannot confirm",()=>{const r=c.extract("resume",[line("Name: Sample"),line("Email: demo@example. invalid")]);const e=field(r,"email");assert.equal(e.value,"demo@example. invalid");assert.equal(e.suggestion.value,"demo@example.invalid");assert.ok(c.validation(r).some(x=>x.includes("Email")));r.fields.forEach(x=>x.reviewed=true);assert.equal(c.confirm(r,true,null),null);assert.equal(c.emailSpacingSuggestion("demo @ example.invalid"),"demo@example.invalid");assert.equal(c.emailSpacingSuggestion("demo@example"),null);assert.equal(c.validEmail("demo..x@example.invalid"),false);});
test("MRZ targeted read keeps visible passport value, offers unconfirmed candidate",()=>{const r=c.extract("passport",[line("Passport number: TESTO0001"),line(a,{recognitionPass:"mrz-1-0"}),line(b,{recognitionPass:"mrz-1-0"})]);const n=field(r,"documentNumber");assert.equal(n.value,"TESTO0001");assert.equal(n.suggestion.value,"TEST00001");assert.ok(!n.reviewed);assert.equal(field(r,"birthDate").value,null);});
test("conflicting reads do not auto-populate or claim passed checks",()=>{const bad=b.slice(0,43)+(b[43]==="0"?"1":"0");const r=c.extract("passport",[line(a),line(bad),line(a,{recognitionPass:"retry"}),line(b,{recognitionPass:"retry"})]);assert.equal(field(r,"documentNumber").value,null);assert.match(r.warnings.join(" "),/conflict/);assert.match(r.warnings.join(" "),/checksum failed/);assert.doesNotMatch(r.warnings.join(" "),/checks passed/);});
test("cannot combine MRZ lines from separate passes or pages",()=>{assert.equal(c.mrzCandidates([line(a,{recognitionPass:"x"}),line(b,{recognitionPass:"y"})]).length,0);assert.equal(c.mrzCandidates([line(a),line(b,{page:2})]).length,0);});
test("retry crop bounded and source coordinates remapped",()=>{assert.deepEqual(q.mrzRetryRegions([line(a),line(b)],1),[]);const regions=q.mrzRetryRegions([line(a,{box:[.1,.44,.8,.03]})],1);assert.ok(regions.length<=2);for(const r of regions)assert.ok(r[0]+r[2]<=1&&r[1]+r[3]<=1);assert.deepEqual(q.remapCropBox([.25,0,.5,.5],[0,.5,1,.5]),[.25,.5,.5,.25]);});
test("quality heuristic distinguishes crisp versus gradual edges in synthetic patterns",()=>{const mk=soft=>{const w=64,h=64,p=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=soft?Math.max(0,Math.min(255,(x-24)*16)):x<32?0:255;const i=4*(y*w+x);p.set([v,v,v,255],i);}return q.imageQualitySignals(p,w,h);};assert.ok(mk(false).softness>mk(true).softness);});

test("conventional email subset preserves legitimate ASCII punctuation and rejects OCR glyphs",()=>{
 for(const valid of ["first.last+tag@example.invalid","o'neil@sub.example.invalid","user_name@example.invalid","a-b@example.invalid"])assert.equal(c.validEmail(valid),true,valid);
 for(const bad of ["demo01S¢@example.invalid","demo😀@example.invalid","name,other@example.invalid","name()@example.invalid","name..tag@example.invalid","name.@example.invalid","name@-example.invalid","name@example-.invalid","name@example","x".repeat(65)+"@example.invalid","x@"+"a".repeat(64)+".invalid"])assert.equal(c.validEmail(bad),false,bad);
 assert.equal(c.emailSpacingSuggestion("demo01S¢@example. invalid"),null);
 assert.equal(c.emailSpacingSuggestion("first.last+tag @ example. invalid"),"first.last+tag@example.invalid");
 const r=c.extract("resume",[line("Name: Sample"),line("Email: demo01S¢@example. invalid")]);
 assert.equal(field(r,"email").value,"demo01S¢@example. invalid");assert.equal(field(r,"email").suggestion,undefined);assert.ok(c.validation(r).some(x=>x.includes("Email")));
});
test("advisory blur threshold handles boundary and unavailable measurements",()=>{
 assert.equal(q.SOFT_EDGE_THRESHOLD,.50);assert.equal(q.shouldWarnSoftEdges(.28),true);assert.equal(q.shouldWarnSoftEdges(.4999),true);assert.equal(q.shouldWarnSoftEdges(.50),false);assert.equal(q.shouldWarnSoftEdges(.67),false);assert.equal(q.shouldWarnSoftEdges(null),false);assert.equal(q.shouldWarnSoftEdges(NaN),false);
});
