/** Phase 1: deterministic, local-only extraction. No operational writes. */
export const documentTypes = ["resume","clearance","passport","identity_card","receipt"] as const;
export type DocumentType = typeof documentTypes[number];
export type Box = [number,number,number,number]; // normalized x, y, width, height
export type SourceLine = {text:string;page:number;box?:Box;confidence?:number;source:"ocr"|"pdf"};
export type Field = {key:string;label:string;value:string|null;rawValue:string|null;confidence:number|null;source:"ocr"|"pdf"|"manual";evidence:SourceLine[];warnings:string[];required:boolean;reviewed:boolean};
export type ExtractionResult = {documentType:DocumentType;schemaVersion:1;fields:Field[];warnings:string[];status:"review_required"|"partially_extracted"|"failed"};
export type ConfirmedExtraction = {documentType:DocumentType;schemaVersion:1;confirmedValues:Record<string,string|null>;warnings:string[];confirmedAt:string;mode:"synthetic_demo";sourceFingerprint:string|null};
type Spec = [string,string,string,boolean?];
const common:Spec[]=[["name","Full name","(?:full name|name|holder)",true]];
export const schemas:Record<DocumentType,Spec[]> = {
 resume:[...common,["email","Email","email"],["phone","Phone","(?:phone|mobile|contact number)"],["title","Job title","(?:job title|position|professional title)"],["education","Education","education"],["employment","Employment history","(?:employment history|experience|work experience)"],["skills","Skills","skills"],["certifications","Certifications","certifications"]],
 clearance:[...common,["clearanceType","Clearance type","(?:clearance type|document type)",true],["issuer","Issuing authority","(?:issuer|issuing authority)",true],["reference","Reference number","(?:reference|clearance no\\.?|reference number)",true],["issuedOn","Issue date","(?:issue date|issued on|date issued)"],["expiresOn","Expiration date","(?:expiration date|expiry date|valid until)"]],
 passport:[["surname","Surname","surname",true],["givenNames","Given names","(?:given names|first names)",true],["documentNumber","Passport number","(?:passport number|passport no\\.?)",true],["nationality","Nationality","nationality",true],["issuer","Issuing country","(?:issuing country|issuer)"],["birthDate","Date of birth","(?:date of birth|birth date)",true],["sex","Sex marker","sex"],["issuedOn","Issue date","(?:issue date|date of issue)"],["expiresOn","Expiration date","(?:expiration date|expiry date|date of expiry)",true]],
 identity_card:[...common,["idType","ID type","(?:id type|document type)",true],["documentNumber","ID number","(?:id number|id no\\.?|license number)",true],["issuer","Issuing authority","(?:issuer|issuing authority)"],["birthDate","Date of birth","(?:date of birth|birth date)"],["issuedOn","Issue date","(?:issue date|date issued)"],["expiresOn","Expiration date","(?:expiration date|expiry date)"],["address","Address","address"]],
 receipt:[["merchant","Merchant","(?:merchant|store)",true],["reference","Receipt / invoice number","(?:receipt no\\.?|receipt number|invoice no\\.?|invoice number|reference)"],["transactionDate","Transaction date","(?:date|transaction date)",true],["currency","Currency","currency",true],["subtotal","Subtotal","sub\\s*total"],["discount","Discount","discount"],["tax","Tax (as printed)","(?:tax|vat)"],["total","Grand total","(?:grand total|total due|amount due|total amount|total)",true],["cash","Cash tendered","(?:cash tendered|cash)"],["change","Change","change"],["paymentMethod","Payment method","payment method"],["lineItems","Line items (as printed)","(?:line items|items)"]]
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
function normalize(key:string,v:string):string {
 const s=v.trim();
 if(moneyKeys.has(key)){const cleaned=s.replace(/^(?:PHP|USD|EUR|₱|\$)\s*/i,"").replace(/(?<=\d),(?=\d{3}(?:[,.]|$))/g,"");return cleaned;}
 if(key==="currency")return s.toUpperCase();
 return s;
}
function field(spec:Spec,line?:SourceLine,raw?:string):Field {
 const [key,label,,required]=spec;
 const value=raw===undefined?null:normalize(key,raw);
 const warnings:string[]=[];
 if(value===null||!value)warnings.push("Not found; enter manually or leave unavailable if optional.");
 if(line?.confidence!==undefined&&line.confidence<85)warnings.push("Low OCR confidence; compare with source.");
 return {key,label,value:value||null,rawValue:raw??null,confidence:line?.confidence??null,source:line?.source??"manual",evidence:line?[line]:[],warnings,required:!!required,reviewed:false};
}
export function extract(type:DocumentType,lines:SourceLine[]):ExtractionResult {
 const warnings:string[]=[];
 const fields=schemas[type].map(spec=>{
  const regex=new RegExp("^\\s*"+spec[2]+"\\s*[:#\\-]\\s*(.+)$","i");
  let line=lines.find(x=>regex.test(x.text));let raw=line?.text.match(regex)?.[1];
  if(type==="resume"&&!raw&&spec[0]==="email"){line=lines.find(x=>/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(x.text));raw=line?.text.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/)?.[0];}
  const f=field(spec,line,raw);
  const candidates=lines.filter(x=>regex.test(x.text)).map(x=>x.text.match(regex)?.[1]?.trim());
  if(new Set(candidates).size>1)f.warnings.push("Multiple different candidates; verify against original.");
  return f;
 });
 if(type==="passport"){
  const a=lines.findIndex(x=>/^P[A-Z<][A-Z<]{42}$/.test(x.text.replace(/\s/g,"").toUpperCase()));
  const mrz=a>=0&&lines[a+1]?parseTD3(lines[a].text,lines[a+1].text):null;
  if(!mrz)warnings.push("TD3 MRZ not recognized. Retake or enter visible fields manually.");
  else{
   for(const [k,v] of Object.entries(mrz.values)){
    const f=fields.find(x=>x.key===k);if(!f)continue;
    const isDate=dateKeys.has(k);
    if(f.value&& !isDate && f.value.toUpperCase().replace(/\s+/g," ")!==v.toUpperCase())f.warnings.push("Visible field differs from MRZ: "+v);
    if(!f.value&&!isDate){f.value=v;f.rawValue=v;f.source=lines[a].source;f.warnings=[];}
    if(isDate){
     f.warnings.push("MRZ date YYMMDD: "+v+". Verify full year against visible date.");
     if(f.value&&validDate(f.value)&&f.value.slice(2).replace(/-/g,"")!==v)f.warnings.push("Visible date differs from MRZ.");
    }
    f.evidence.push(lines[a],lines[a+1]);
   }
   for(const [k,ok] of Object.entries(mrz.checks))if(!ok){warnings.push("MRZ "+k+" checksum failed.");fields.find(x=>x.key===k)?.warnings.push("MRZ checksum failed.");}
   if(Object.values(mrz.checks).every(Boolean))warnings.push("MRZ checks passed (internal consistency only; not authenticity).");
  }
 }
 if(type==="receipt"&&!fields.find(f=>f.key==="currency")?.value){
  const total=fields.find(f=>f.key==="total");
  const match=total?.rawValue?.match(/^(PHP|USD|EUR|₱)\s*/i);
  if(match){const f=fields.find(x=>x.key==="currency")!;f.value=match[1]==="₱"?"PHP":match[1].toUpperCase();f.rawValue=match[1];f.evidence=total!.evidence;f.source=total!.source;f.warnings=["Currency inferred from explicit total label; verify."];}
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
