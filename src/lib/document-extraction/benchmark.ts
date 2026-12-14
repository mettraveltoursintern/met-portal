/** Versioned fictional corpus: no employee/client information, no external services. */
import {documentTypes,checkDigit,extract,confirm,type DocumentType,type SourceLine,type ExtractionResult} from "./core";
export const corpusVersion="met-synthetic-v2.2";
export type Format="native_pdf"|"image"|"scanned_pdf";
export type Condition="clean"|"blur"|"skew"|"low_contrast"|"glare"|"missing"|"conflicting";
export type Fixture={id:string;type:DocumentType;split:"tuning"|"held_out";format:Format;condition:Condition;lines:string[];expected:Record<string,string|null>;critical:string[]};
const counts:Record<DocumentType,number>={resume:30,clearance:20,passport:30,identity_card:30,receipt:40};
const conditions:Condition[]=["clean","clean","clean","clean","blur","skew","low_contrast","glare","missing","conflicting"];
const months=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function build(type:DocumentType,n:number):Fixture{
 const tag=String(n+1).padStart(3,"0"),year=2024+n%3,day=String(n%27+1).padStart(2,"0"),month=String(n%12+1).padStart(2,"0");
 const date=year+"-"+month+"-"+day,expiry=(year+5)+"-"+month+"-"+day,birth="1999-"+month+"-"+day;
 const condition=conditions[n%10],format:Format=["blur","skew","low_contrast","glare"].includes(condition)?(n%2?"image":"scanned_pdf"):(["native_pdf","image","scanned_pdf"] as const)[Math.floor(n/2)%3];
 const split=n<counts[type]-10?"tuning":"held_out";
 const expected:Record<string,string|null>={},lines=["SYNTHETIC "+type.toUpperCase()+" "+tag+" - NOT VALID"],critical:string[]=[];
 const layout=n%5;
 function add(key:string,label:string,value:string|null,required=false,printed?:string){
  expected[key]=value;if(required)critical.push(key);if(value===null)return;
  const v=printed??value;
  if(layout===0)lines.push(label+": "+v);
  else if(layout===1)lines.push(label.toUpperCase()+"  "+v);
  else if(layout===2)lines.push(label+" - "+v);
  else if(layout===3)lines.push(label,v);
  else lines.push(label+" "+v);
 }
 const datePrint=(v:string)=>layout===1?v.slice(8)+" "+months[Number(v.slice(5,7))-1]+" "+v.slice(0,4):layout===2?v.replace(/-/g,"/"):v;
 if(type==="receipt"){
  const amount=(1000+n*13+0.25).toFixed(2),merchant="Fictional Supply Lab "+tag,currency=n%4===0?"USD":"PHP";
  add("merchant",n%2?"Seller":"Merchant",merchant,true);add("reference","Receipt number","DEMO-R-"+tag);
  add("transactionDate","Transaction date",date,true,datePrint(date));add("transactionTime","Time","14:35");
  if(n%3!==0)add("currency","Currency",currency,true);else{expected.currency=currency;critical.push("currency");}
  add("subtotal","Subtotal",amount);
  add("total",n%2?"Amount payable":"Grand total",condition==="missing"?null:amount,true,currency+" "+Number(amount).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2}));
  if(condition==="missing"&&n%3===0)expected.currency=null;
  add("tax","VAT",null);add("change","Change","0.00");add("cash","Cash tendered",amount);
  if(condition==="conflicting")lines.push("Total: "+(Number(amount)+10).toFixed(2));
 }else if(type==="passport"){
  const surname="Example",given="Test",num="DEMO"+String(n+1).padStart(5,"0");
  add("surname","Surname",surname,true);add("givenNames","Given names",given,true);add("documentNumber","Passport number",num,true);
  add("nationality","Nationality","XXX",true);add("issuer","Issuing country","XXX");add("birthDate","Date of birth",birth,true,datePrint(birth));
  add("expiresOn","Expiry date",condition==="missing"?null:expiry,true,datePrint(expiry));add("issuedOn","Issue date",date,false,datePrint(date));
  const first="P<XXXEXAMPLE<<TEST".padEnd(44,"<"),dob=birth.slice(2).replace(/-/g,""),exp=expiry.slice(2).replace(/-/g,""),opt="<".repeat(14);
  const second=num+checkDigit(num)+"XXX"+dob+checkDigit(dob)+"<"+exp+checkDigit(exp)+opt+checkDigit(opt);
  const valid=second+checkDigit(second.slice(0,10)+second.slice(13,20)+second.slice(21,43));
  lines.push(first,condition==="conflicting"?valid.slice(0,43)+(valid[43]==="0"?"1":"0"):valid);
 }else if(type==="resume"){
  add("name","Name","Sample Applicant "+tag,true);add("email","Email",condition==="missing"?null:"demo"+tag+"@example.invalid",true);
  add("phone","Phone","000-000-"+tag+"0");add("title","Job title","Fictional Coordinator");
  const education="Example College | 2020-2024\nSample Training Centre | 2025";
  const employment="Fictional Office | 2024-06\nSample Lab | 2025";
  add("education","Education",education);add("employment","Employment history",employment);add("skills","Skills","Documentation, Scheduling");
  add("certifications","Certifications","Sample certificate 2025");
  if(condition==="conflicting")lines.push("Name: Different Fictional Applicant");
 }else if(type==="clearance"){
  add("name","Employee name","Sample Employee "+tag,true);add("clearanceType","Clearance type","Fictional clearance",true);
  add("issuer","Issuing authority","Example Office",true);add("reference","Reference number",condition==="missing"?null:"DEMO-C-"+tag,true);
  add("issuedOn","Issue date",date,false,datePrint(date));add("expiresOn","Valid until",expiry,false,datePrint(expiry));
  if(condition==="conflicting")lines.push("Reference number: DIFFERENT-"+tag);
 }else{
  add("name","Cardholder","Sample Holder "+tag,true);add("idType","ID type","Fictional test card",true);
  add("documentNumber","Card number",condition==="missing"?null:"DEMO-ID-"+tag,true);add("issuer","Issuing authority","Example Office");
  add("birthDate","Birth date",birth,false,datePrint(birth));add("issuedOn","Issue date",date,false,datePrint(date));add("expiresOn","Expiry date",null);
  if(condition==="conflicting")lines.push("ID number: DIFFERENT-"+tag);
 }
 return {id:type+"-"+tag,type,condition,format,split,lines:lines.flatMap(l=>l.split("\n")),expected,critical};
}
export const corpus:Fixture[]=documentTypes.flatMap(type=>Array.from({length:counts[type]},(_,i)=>build(type,i)));
export type Score={id:string;type:DocumentType;split:Fixture["split"];format:Format;condition:Condition;durationMs:number;correct:number;tested:number;criticalCorrect:number;criticalTested:number;missingExpected:number;missingPreserved:number;falsePopulated:number;warnings:number;confirmationBlocked:boolean;mrzExpected?:"consistent"|"tampered";mrzObserved?:"consistent"|"failed"|"unrecognized";error?:string;fields:{key:string;correct:boolean;expectedMissing:boolean;actualMissing:boolean}[]};
function canonical(key:string,v:string|null|undefined){if(v==null)return null;const normalized=v.trim().replace(/\s+/g," ");return ["documentNumber","reference","currency","birthDate","issuedOn","expiresOn","transactionDate","transactionTime","total","subtotal","tax","discount","cash","change"].includes(key)?normalized:normalized.toLowerCase();}
export function score(f:Fixture,r:ExtractionResult,durationMs:number,error?:string):Score{
 const fields=Object.entries(f.expected).map(([key,expected])=>{const actual=r.fields.find(x=>x.key===key)?.value??null;return {key,correct:canonical(key,expected)===canonical(key,actual),expectedMissing:expected===null,actualMissing:actual===null};});
 const critical=fields.filter(x=>f.critical.includes(x.key)),missing=fields.filter(x=>x.expectedMissing);
 return {id:f.id,type:f.type,split:f.split,format:f.format,condition:f.condition,durationMs,correct:fields.filter(x=>x.correct).length,tested:fields.length,criticalCorrect:critical.filter(x=>x.correct).length,criticalTested:critical.length,missingExpected:missing.length,missingPreserved:missing.filter(x=>x.actualMissing).length,falsePopulated:missing.filter(x=>!x.actualMissing).length,warnings:r.warnings.length+r.fields.reduce((n,x)=>n+x.warnings.length,0),confirmationBlocked:confirm(r,true,null)===null,...(f.type==="passport"?{mrzExpected:f.condition==="conflicting"?"tampered" as const:"consistent" as const,mrzObserved:r.warnings.some(w=>w.includes("checksum failed"))?"failed" as const:r.warnings.some(w=>w.includes("checks passed"))?"consistent" as const:"unrecognized" as const}:{}),fields,...(error?{error}:{})};
}
export function parserBenchmark():Score[]{return corpus.map(f=>{const start=performance.now();const lines:SourceLine[]=f.lines.map(text=>({text,page:1,source:"pdf"}));return score(f,extract(f.type,lines),performance.now()-start);});}
export function summarize(scores:Score[]){
 const sum=(fn:(s:Score)=>number)=>scores.reduce((n,s)=>n+fn(s),0);
 const times=scores.map(s=>s.durationMs).sort((a,b)=>a-b);
 return {documents:scores.length,correct:sum(s=>s.correct),tested:sum(s=>s.tested),criticalCorrect:sum(s=>s.criticalCorrect),criticalTested:sum(s=>s.criticalTested),missingExpected:sum(s=>s.missingExpected),missingPreserved:sum(s=>s.missingPreserved),falsePopulated:sum(s=>s.falsePopulated),confirmationBlocked:scores.filter(s=>s.confirmationBlocked).length,failures:scores.filter(s=>s.error).length,receiptTotalCurrencyCorrect:scores.filter(s=>s.type==="receipt").flatMap(s=>s.fields).filter(f=>["total","currency"].includes(f.key)&&f.correct).length,receiptTotalCurrencyTested:scores.filter(s=>s.type==="receipt").flatMap(s=>s.fields).filter(f=>["total","currency"].includes(f.key)).length,mrzTampered:scores.filter(s=>s.mrzExpected==="tampered").length,mrzFalsePass:scores.filter(s=>s.mrzExpected==="tampered"&&s.mrzObserved==="consistent").length,mrzUnrecognized:scores.filter(s=>s.mrzObserved==="unrecognized").length,medianMs:times.length?times[Math.floor((times.length-1)/2)]:0,p95Ms:times.length?times[Math.ceil(times.length*.95)-1]:0};
}
