import {checkDigit,type DocumentType} from "./core";
const first="P<XXXEXAMPLE<<SAMPLE".padEnd(44,"<");
const doc="TEST00001",birth="990101",expiry="350101",optional="<<<<<<<<<<<<<<";
const middle=doc+checkDigit(doc)+"XXX"+birth+checkDigit(birth)+"<"+expiry+checkDigit(expiry)+optional+checkDigit(optional);
const second=middle+checkDigit(middle.slice(0,10)+middle.slice(13,20)+middle.slice(21,43));
export const fixtureLines:Record<DocumentType,string[]>={
 resume:["SYNTHETIC RESUME — NOT A REAL PERSON","Name: Sample Applicant","Email: applicant@example.invalid","Phone: 000-000-0000","Job title: Sample Coordinator","Education: Example College, 2024","Employment history: Example Company, 2024","Skills: Scheduling, documentation","Certifications: Sample Training"],
 clearance:["SYNTHETIC CLEARANCE — NOT VALID","Name: Sample Employee","Clearance type: Example employment clearance","Issuer: Fictional Issuing Office","Reference number: DEMO-CLR-100","Issue date: 2026-01-15","Expiration date: 2027-01-15"],
 passport:["SYNTHETIC MRZ TEST — NOT A PASSPORT","Surname: Example","Given names: Sample","Passport number: TEST00001","Nationality: XXX","Issuing country: XXX","Date of birth: 1999-01-01","Sex: <","Issue date: 2025-01-01","Expiration date: 2035-01-01",first,second],
 identity_card:["SYNTHETIC ID — NOT VALID","Name: Sample Employee","ID type: Fictional ID","ID number: TEST-ID-001","Issuer: Example Office","Date of birth: 1999-01-01","Issue date: 2026-01-15","Address: Sample City"],
 receipt:["SYNTHETIC RECEIPT — NOT VALID","Merchant: Sample Office Supplies","Receipt number: DEMO-00482","Date: 2026-12-14","Currency: PHP","Items: Paper 350.00; Ink 450.00; Pens 50.00","Subtotal: 850.00","Grand total: PHP 850.00","Cash: 1000.00","Change: 150.00","Payment method: Cash"]
};
export function sampleImage(type:DocumentType):HTMLCanvasElement{
 const c=document.createElement("canvas");c.width=1500;c.height=Math.max(850,200+fixtureLines[type].length*52);
 const ctx=c.getContext("2d")!;ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);
 ctx.fillStyle="#111";ctx.font="32px monospace";fixtureLines[type].forEach((line,i)=>ctx.fillText(line.replace(/—/g,"-"),42,75+i*52));
 ctx.font="24px sans-serif";ctx.fillStyle="#64748b";ctx.fillText("MET DEVELOPMENT FIXTURE / NO REAL PERSONAL DATA",42,c.height-45);return c;
}
export function samplePdf(type:DocumentType):Uint8Array{return textPdf(fixtureLines[type]);}
export function textPdf(lines:string[]):Uint8Array{
 const esc=(s:string)=>s.replace(/[^\x20-\x7e]/g,"-").replace(/[\\()]/g,c=>"\\"+c);
 const stream="BT /F1 11 Tf 30 760 Td "+lines.map((l,i)=>(i?"0 -20 Td ":"")+"("+esc(l)+") Tj").join("\n")+" ET";
 const objects=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>","<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>","<< /Length "+stream.length+" >>\nstream\n"+stream+"\nendstream"];
 let pdf="%PDF-1.4\n";const offsets=[0];objects.forEach((o,i)=>{offsets.push(pdf.length);pdf+=(i+1)+" 0 obj\n"+o+"\nendobj\n";});
 const xref=pdf.length;pdf+="xref\n0 6\n0000000000 65535 f \n"+offsets.slice(1).map(o=>String(o).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n";return new TextEncoder().encode(pdf);
}
