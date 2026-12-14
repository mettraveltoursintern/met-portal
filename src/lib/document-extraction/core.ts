/** Phase 2: deterministic, local-only extraction. No operational writes. */
export const documentTypes = ["resume","clearance","passport","identity_card","receipt"] as const;
export type DocumentType = typeof documentTypes[number];
export type Box = [number,number,number,number]; // normalized x, y, width, height
export type SourceLine = {text:string;page:number;box?:Box;confidence?:number;source:"ocr"|"pdf"};
export type Field = {key:string;label:string;value:string|null;rawValue:string|null;confidence:number|null;source:"ocr"|"pdf"|"manual";evidence:SourceLine[];warnings:string[];required:boolean;reviewed:boolean};
export type ExtractionResult = {documentType:DocumentType;schemaVersion:1;fields:Field[];warnings:string[];status:"review_required"|"partially_extracted"|"failed"};
export type ConfirmedExtraction = {documentType:DocumentType;schemaVersion:1;confirmedValues:Record<string,string|null>;warnings:string[];confirmedAt:string;mode:"synthetic_demo";sourceFingerprint:string|null};
type Spec = [string,string,string,boolean?];
const common:Spec[]=[["name","Full name","(?:full name|name|holder|employee name|applicant name|cardholder)",true]];
export const schemas:Record<DocumentType,Spec[]> = {
 resume:[...common,["email","Email","email"],["phone","Phone","(?:phone|mobile|contact number)"],["title","Job title","(?:job title|position|professional title)"],["education","Education","education"],["employment","Employment history","(?:employment history|experience|work experience)"],["skills","Skills","skills"],["certifications","Certifications","certifications"]],
 clearance:[...common,["clearanceType","Clearance type","(?:clearance type|document type)",true],["issuer","Issuing authority","(?:issuer|issuing authority)",true],["reference","Reference number","(?:reference number|clearance no\\.?|reference)",true],["issuedOn","Issue date","(?:issue date|issued on|date issued)"],["expiresOn","Expiration date","(?:expiration date|expiry date|valid until)"]],
 passport:[["surname","Surname","surname",true],["givenNames","Given names","(?:given names|first names)",true],["documentNumber","Passport number","(?:passport number|passport no\\.?|document number)",true],["nationality","Nationality","nationality",true],["issuer","Issuing country","(?:issuing country|issuer)"],["birthDate","Date of birth","(?:date of birth|birth date)",true],["sex","Sex marker","sex"],["issuedOn","Issue date","(?:issue date|date of issue)"],["expiresOn","Expiration date","(?:expiration date|expiry date|date of expiry|valid until)",true]],
 identity_card:[...common,["idType","ID type","(?:id type|document type)",true],["documentNumber","ID number","(?:id number|id no\\.?|license number|card number)",true],["issuer","Issuing authority","(?:issuer|issuing authority)"],["birthDate","Date of birth","(?:date of birth|birth date)"],["issuedOn","Issue date","(?:issue date|date issued)"],["expiresOn","Expiration date","(?:expiration date|expiry date)"],["address","Address","address"]],
 receipt:[["merchant","Merchant","(?:merchant|store|seller|supplier)",true],["reference","Receipt / invoice number","(?:receipt no\\.?|receipt number|invoice no\\.?|invoice number|reference)"],["transactionDate","Transaction date","(?:transaction date|invoice date|receipt date|date)",true],["transactionTime","Transaction time","(?:transaction time|time)"],["currency","Currency","currency",true],["subtotal","Subtotal","sub\\s*total"],["discount","Discount","discount"],["tax","Tax (as printed)","(?:tax|vat)"],["total","Grand total","(?:grand total|total due|amount due|total amount|amount payable|net payable|total)",true],["cash","Cash tendered","(?:cash tendered|cash)"],["change","Change","change"],["paymentMethod","Payment method","payment method"],["lineItems","Line items (as printed)","(?:line items|items)"]]
};
export function checkDigit(value:string):string {
 if(!/^[A-Z0-9<]*$/.test(value)) throw Error("Invalid MRZ character");
 return String([...value].reduce((s,c,i)=>s+(c==="<"?0:/\d/.test(c)?Number(c):c.charCodeAt(0)-55)*[7,3,1][i%3],0)%10);
}
export function parseTD3(first:string,second:string) {
 const a=first.replace(/\s/g,"").toUpperCase(),b=second.replace(/\s/g,"").toUpperCase();
 if(!/^P[A-Z<][A-Z<]{3}[A-Z<]{39}$/.test(a)||!/^[A-Z0-9<]{44}$/.test(b)) return null;
 const [surname,given=""]=a.slice(5).split("<<");
 const name=(s:string)=>s.replace(/<+/g," ").trim();
 const checks={documentNumber:checkDigit(b.slice(0,9))===b[9],birthDate:checkDigit(b.slice(13,19))===b[19],expiresOn:checkDigit(b.slice(21,27))===b[27],optionalData: b[42]==="<" ? /^<+$/.test(b.slice(28,42)):checkDigit(b.slice(28,42))===b[42],composite:checkDigit(b.slice(0,10)+b.slice(13,20)+b.slice(21,43))===b[43]};
 return {values:{surname:name(surname),givenNames:name(given),issuer:a.slice(2,5),documentNumber:b.slice(0,9).replace(/<+$/,""),nationality:b.slice(10,13),birthDate:b.slice(13,19),sex:b[20],expiresOn:b.slice(21,27)},checks};
}
export function validDate(s:string):boolean {
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
 const d=new Date(s+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;
}
const dateKeys=new Set(["birthDate","issuedOn","expiresOn","transactionDate"]);
const moneyKeys=new Set(["subtotal","discount","tax","total","cash","change"]);
export function cents(s:string|null):number|null {
 if(s===null||!/^\d{1,10}(?:\.\d{1,2})?$/.test(s))return null;
 const [whole,fraction=""]=s.split(".");const v=Number(whole)*100+Number(fraction.padEnd(2,"0"));return Number.isSafeInteger(v)?v:null;
}
const sectionKeys=new Set(["education","employment","certifications","skills","lineItems"]);
const months=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
export function normalizeDate(raw:string):string|null{
 const s=raw.trim();
 if(validDate(s))return s;
 // Only explicit year-first or alphabetic month forms; no ambiguous numeric D/M inference.
 let y="",m="",d="";
 const iso=s.match(/^(\d{4})[/.](\d{1,2})[/.](\d{1,2})$/);
 const dayFirst=s.match(/^(\d{1,2})[ \-]([A-Za-z]{3,9})[ ,\-]+(\d{4})$/);
 const monthFirst=s.match(/^([A-Za-z]{3,9})[ \-](\d{1,2}),?[ \-]+(\d{4})$/);
 if(iso){[,y,m,d]=iso;}
 else if(dayFirst||monthFirst){const a=dayFirst??monthFirst!;y=a[3];d=a[dayFirst?1:2];const name=a[dayFirst?2:1].toLowerCase();const full=["january","february","march","april","may","june","july","august","september","october","november","december"];const idx=months.indexOf(name)>=0?months.indexOf(name):full.indexOf(name);if(idx<0)return null;m=String(idx+1);}
 else return null;
 const out=y+"-"+m.padStart(2,"0")+"-"+d.padStart(2,"0");return validDate(out)?out:null;
}
export function normalizeMoney(raw:string):string|null{
 // Accept unambiguous decimal-dot formats only; require explicit review for locale ambiguity.
 const s=raw.trim().replace(/^(?:PHP|USD|EUR|GBP|JPY|₱|\$)\s*/i,"").replace(/\s+(?:PHP|USD|EUR|GBP|JPY)$/i,"").trim();
 if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(s))return null;
 // A single comma with three following digits and no decimal could be a decimal-comma amount.
 if(/^\d{1,3},\d{3}$/.test(s))return null;
 const v=s.replace(/,/g,"");if(cents(v)===null)return null;
 const [w,f=""]=v.split(".");return w.replace(/^0+(?=\d)/,"")+"."+f.padEnd(2,"0");
}
function normalize(key:string,v:string):string|null {
 const s=v.trim();if(!s||/^(?:n\/a|unknown|unreadable|\?+|[-–—]+|\[unreadable\])$/i.test(s))return null;
 if(moneyKeys.has(key))return normalizeMoney(s);
 if(dateKeys.has(key))return normalizeDate(s);
 if(key==="currency"){if(s==="₱")return "PHP";return /^[A-Za-z]{3}$/.test(s)?s.toUpperCase():null;}
 return s;
}
function field(spec:Spec,evidence:SourceLine[],raw?:string):Field {
 const [key,label,,required]=spec;
 const value=raw===undefined?null:normalize(key,raw);
 const warnings:string[]=[];
 if(raw===undefined)warnings.push("Not found; enter manually or leave unavailable if optional.");
 else if(value===null)warnings.push("Unreadable, ambiguous or invalid value; verify original and enter manually.");
 const confidences=evidence.map(x=>x.confidence).filter((v):v is number=>v!==undefined);
 const confidence=confidences.length?Math.min(...confidences):null;
 if(confidence!==null&&confidence<85)warnings.push("Low OCR confidence; compare with source.");
 return {key,label,value,rawValue:raw??null,confidence,source:evidence[0]?.source??"manual",evidence,warnings,required:!!required,reviewed:false};
}
type Candidate={raw:string;evidence:SourceLine[]};
export function extract(type:DocumentType,lines:SourceLine[]):ExtractionResult {
 const warnings:string[]=[];
 const specs=schemas[type];
 const labels=specs.map(spec=>new RegExp("^\\s*(?:"+spec[2]+")\\s*(?:[:#\\-]\\s*|\\s{2,}|\\s+(?=\\S)|$)(.*?)\\s*$","i"));
 const recognized=(text:string)=>labels.some(r=>r.test(text));
 const fields=specs.map((spec,index)=>{
  const regex=labels[index],candidates:Candidate[]=[];
  for(let i=0;i<lines.length;i++){
   const line=lines[i],m=line.text.match(regex);if(!m)continue;
   const evidence=[line];let raw=m[1].trim();
   if(sectionKeys.has(spec[0])&&type==="resume"){
    for(let j=i+1;j<lines.length&&j<=i+12;j++){
     const next=lines[j];if(recognized(next.text)||/^(?:SYNTHETIC|MET DEVELOPMENT FIXTURE)\b/i.test(next.text)||!next.text.trim())break;
     evidence.push(next);raw+=(raw?"\n":"")+next.text.trim();
    }
   }else if(!raw&&lines[i+1]&&lines[i+1].page===line.page&&!recognized(lines[i+1].text)&&!/^(?:SYNTHETIC|MET DEVELOPMENT FIXTURE)\b/i.test(lines[i+1].text)){
    // Avoid taking an unrelated column as a value when positioned evidence is available.
    const next=lines[i+1];if(!line.box||!next.box||Math.abs(line.box[0]-next.box[0])<0.12){raw=next.text.trim();evidence.push(next);}
   }
   if(raw)candidates.push({raw,evidence});
  }
  if(type==="resume"&&!candidates.length&&spec[0]==="email"){
   const line=lines.find(x=>/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(x.text));const raw=line?.text.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/)?.[0];if(line&&raw)candidates.push({raw,evidence:[line]});
  }
  // Do not infer unknown names, issuers or totals from arbitrary page text.
  const repeat=type==="resume"&&sectionKeys.has(spec[0]);
  const f=field(spec,repeat?candidates.flatMap(c=>c.evidence):candidates[0]?.evidence??[],repeat&&candidates.length?candidates.map(c=>c.raw).join("\n"):candidates[0]?.raw);
  if(!repeat&&new Set(candidates.map(c=>normalize(spec[0],c.raw)??c.raw)).size>1){f.warnings.push("Multiple different candidates; verify against original.");f.evidence=candidates.flatMap(c=>c.evidence);}
  return f;
 });
 if(type==="passport"){
  const a=lines.findIndex(x=>/^P[A-Z<][A-Z<]{42}$/.test(x.text.replace(/\s/g,"").toUpperCase()));
  const b=a>=0?lines.findIndex((l,i)=>i>a&&i<=a+3&&l.page===lines[a].page&&/^[A-Z0-9<]{44}$/.test(l.text.replace(/\s/g,"").toUpperCase())):-1;
  const mrz=a>=0&&b>=0?parseTD3(lines[a].text,lines[b].text):null;
  if(!mrz)warnings.push("TD3 MRZ not recognized. Retake or enter visible fields manually.");
  else{
   for(const [k,v] of Object.entries(mrz.values)){
    const f=fields.find(x=>x.key===k);if(!f)continue;
    const isDate=dateKeys.has(k);
    if(f.value&& !isDate && f.value.toUpperCase().replace(/\s+/g," ")!==v.toUpperCase())f.warnings.push("Visible field differs from MRZ: "+v);
    if(!f.value&&!isDate&&v){f.value=v;f.rawValue=v;f.source=lines[a].source;f.warnings=["MRZ-derived value; verify visual field."];const conf=[lines[a].confidence,lines[b].confidence].filter((n):n is number=>n!==undefined);f.confidence=conf.length?Math.min(...conf):null;}
    if(isDate){
     f.warnings.push("MRZ date YYMMDD: "+v+". Verify full year against visible date.");
     if(f.value&&validDate(f.value)&&f.value.slice(2).replace(/-/g,"")!==v)f.warnings.push("Visible date differs from MRZ.");
    }
    f.evidence.push(lines[a],lines[b]);
   }
   for(const [k,ok] of Object.entries(mrz.checks))if(!ok){warnings.push("MRZ "+k+" checksum failed.");fields.find(x=>x.key===k)?.warnings.push("MRZ checksum failed.");}
   if(Object.values(mrz.checks).every(Boolean))warnings.push("MRZ checks passed (internal consistency only; not authenticity).");
  }
 }
 if(type==="receipt"){
  const total=fields.find(f=>f.key==="total");
  const match=total?.rawValue?.match(/^(PHP|USD|EUR|GBP|JPY|₱)\s*|\s+(PHP|USD|EUR|GBP|JPY)$/i);
  if(match){const f=fields.find(x=>x.key==="currency")!,raw=match[1]??match[2],code=raw==="₱"?"PHP":raw.toUpperCase();if(f.value&&f.value!==code){f.warnings.push("Currency conflicts with explicit total currency.");}else if(!f.value){f.value=code;f.rawValue=raw;f.evidence=total!.evidence;f.source=total!.source;f.warnings=["Currency read from explicit total label; verify."];}}
 }
 return {documentType:type,schemaVersion:1,fields,warnings,status:!lines.length?"failed":fields.some(f=>f.required&&!f.value)?"partially_extracted":"review_required"};
}
export function validation(result:ExtractionResult):string[]{
 const issues:string[]=[];
 for(const f of result.fields){
  const s=f.value?.trim()||null;
  if(f.required&&!s)issues.push(f.label+" is required.");
  if(s&&dateKeys.has(f.key)&&!validDate(s))issues.push(f.label+": use YYYY-MM-DD; verify ambiguous dates.");
  if(s&&moneyKeys.has(f.key)&&cents(s)===null)issues.push(f.label+": enter a nonnegative decimal amount.");
  if(s&&f.key==="transactionTime"&&!/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(s))issues.push("Transaction time: use 24-hour HH:MM or HH:MM:SS.");
  if(s&&f.key==="currency"&&!/^[A-Z]{3}$/.test(s))issues.push("Currency: enter an explicit three-letter code.");
 }
 const v=(k:string)=>result.fields.find(f=>f.key===k)?.value??null;
 if(v("issuedOn")&&v("expiresOn")&&validDate(v("issuedOn")!)&&validDate(v("expiresOn")!)&&v("issuedOn")!>v("expiresOn")!)issues.push("Issue date is after expiration date.");
 return issues;
}
export function receiptWarnings(result:ExtractionResult):string[]{
 if(result.documentType!=="receipt")return [];
 const v=(k:string)=>cents(result.fields.find(f=>f.key===k)?.value??null);
 const total=v("total"),cash=v("cash"),change=v("change"),subtotal=v("subtotal"),tax=v("tax"),discount=v("discount");
 const warnings:string[]=[];
 if(total!==null&&cash!==null&&change!==null&&cash-change!==total)warnings.push("Cash less change does not match total. Verify printed amounts.");
 if(total!==null&&subtotal!==null&&tax!==null&&discount!==null&&subtotal+tax-discount!==total)warnings.push("Subtotal + tax − discount differs from total; VAT may be inclusive. Verify, do not recalculate.");
 return warnings;
}
export function confirm(result:ExtractionResult,acknowledged:boolean,sourceFingerprint:string|null):ConfirmedExtraction|null{
 if(!acknowledged||validation(result).length||result.fields.some(f=>!f.reviewed))return null;
 return {documentType:result.documentType,schemaVersion:1,confirmedValues:Object.fromEntries(result.fields.map(f=>[f.key,f.value?.trim()||null])),warnings:[...result.warnings,...receiptWarnings(result),...result.fields.flatMap(f=>f.warnings.map(w=>f.label+": "+w))],confirmedAt:new Date().toISOString(),mode:"synthetic_demo",sourceFingerprint};
}
