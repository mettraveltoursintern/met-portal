import {executiveSummary,sections,reportBasis,rowHeaders,rowValues,rowDescription,type Report} from "./reports";
const enc=new TextEncoder();
export function xml(value:unknown){return String(value??"").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]!));}
function crc(bytes:Uint8Array){let n=0xffffffff;for(const b of bytes){n^=b;for(let k=0;k<8;k++)n=(n>>>1)^((n&1)?0xedb88320:0);}return (n^0xffffffff)>>>0;}
// Minimal uncompressed ZIP (OOXML files use ordinary ZIP containers).
export function zip(entries:Record<string,string>):Uint8Array<ArrayBuffer>{
 const chunks:Uint8Array<ArrayBuffer>[]=[],central:Uint8Array<ArrayBuffer>[]=[];let offset=0,centralSize=0;
 for(const [name,content] of Object.entries(entries)){
  const key=enc.encode(name),data=enc.encode(content),sum=crc(data);
  const local=new Uint8Array(30+key.length),v=new DataView(local.buffer);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,33,true);v.setUint32(14,sum,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,key.length,true);local.set(key,30);
  const record=new Uint8Array(46+key.length),c=new DataView(record.buffer);
  c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x800,true);c.setUint16(14,33,true);c.setUint32(16,sum,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,key.length,true);c.setUint32(42,offset,true);record.set(key,46);
  chunks.push(local,data);central.push(record);offset+=local.length+data.length;centralSize+=record.length;
 }
 const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,central.length,true);e.setUint16(10,central.length,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
 const out=new Uint8Array(offset+centralSize+22);let i=0;for(const chunk of [...chunks,...central,end]){out.set(chunk,i);i+=chunk.length;}return out;
}
const decl='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const relNS="http://schemas.openxmlformats.org/package/2006/relationships";
const office="http://schemas.openxmlformats.org/officeDocument/2006/relationships/";
const contentNS="http://schemas.openxmlformats.org/package/2006/content-types";
const rootRel=(target:string)=>decl+'<Relationships xmlns="'+relNS+'"><Relationship Id="rId1" Type="'+office+'officeDocument" Target="'+target+'"/></Relationships>';
const contentTypes=(overrides:string)=>decl+'<Types xmlns="'+contentNS+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+overrides+'</Types>';
const summaryLines=(r:Report)=>["MET Travels and Tours | DEMO Progress Report",r.scope,"Generated "+r.generated+" | Manila date "+r.today,"Workspace revision "+r.revision,reportBasis,executiveSummary(r)];
export function wordBytes(r:Report){
 const p=(s:string,heading=false)=>'<w:p><w:pPr><w:spacing w:after="100"/></w:pPr><w:r><w:rPr>'+(heading?'<w:b/><w:color w:val="AD235E"/><w:sz w:val="28"/>':'<w:sz w:val="21"/>')+'</w:rPr><w:t xml:space="preserve">'+xml(s)+'</w:t></w:r></w:p>';
 let body=summaryLines(r).map((s,i)=>p(s,i===0)).join("");
 for(const [name,group] of [["Projects",r.projects],["Departments",r.departments],["Employees",r.employees]] as const){body+=p(name,true)+group.map(g=>p(g.name+" | "+g.total+" tasks | "+g.done+" completed | "+g.overdue+" overdue | "+(g.progress===null?"N/A":g.progress+"%"))).join("");}
 for(const s of sections(r))body+=p(s.title+" ("+s.rows.length+")",true)+(s.rows.length?s.rows.map(x=>p(rowDescription(x))).join(""):p("None."));
 return zip({"[Content_Types].xml":contentTypes('<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'),"_rels/.rels":rootRel("word/document.xml"),"word/document.xml":decl+'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000"/></w:sectPr></w:body></w:document>'});
}
const col=(i:number):string=>i<26?String.fromCharCode(65+i):col(Math.floor(i/26)-1)+col(i%26);
function sheet(rows:(string|number)[][]){
 return decl+'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((value,j)=>{const ref=col(j)+(i+1);return typeof value==="number"&&Number.isFinite(value)?'<c r="'+ref+'"><v>'+value+'</v></c>':'<c r="'+ref+'" t="inlineStr"><is><t xml:space="preserve">'+xml(value)+'</t></is></c>';}).join("")+'</row>').join("")+'</sheetData></worksheet>';
}
export function excelBytes(r:Report){
 const groups=(g:Report["projects"])=>([["Name","Tasks","Completed","Overdue","Mean progress (%)"],...g.map(x=>[x.name,x.total,x.done,x.overdue,x.progress??"N/A"])] as (string|number)[][]);
 const sheets=[{name:"Summary",rows:summaryLines(r).map(s=>[s])},{name:"Tasks",rows:[rowHeaders,...r.rows.map(rowValues)]},{name:"Projects",rows:groups(r.projects)},{name:"Departments",rows:groups(r.departments)},{name:"Employees",rows:groups(r.employees)},{name:"Next steps",rows:[["Task","Owner","Action"],...r.rows.filter(x=>x.next).map(x=>[x.title,x.owner,x.next])]}];
 const entries:Record<string,string>={"[Content_Types].xml":contentTypes('<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+sheets.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join("")),"_rels/.rels":rootRel("xl/workbook.xml"),"xl/workbook.xml":decl+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+sheets.map((s,i)=>'<sheet name="'+xml(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join("")+'</sheets></workbook>',"xl/_rels/workbook.xml.rels":decl+'<Relationships xmlns="'+relNS+'">'+sheets.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+office+'worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join("")+'</Relationships>'};
 sheets.forEach((s,i)=>{entries["xl/worksheets/sheet"+(i+1)+".xml"]=sheet(s.rows);});return zip(entries);
}
export function printHtml(r:Report){
 const group=(name:string,rows:Report["projects"])=>'<h2>'+xml(name)+'</h2><table><thead><tr><th>Name</th><th>Tasks</th><th>Completed</th><th>Overdue</th><th>Progress</th></tr></thead><tbody>'+rows.map(g=>'<tr><td>'+xml(g.name)+'</td><td>'+g.total+'</td><td>'+g.done+'</td><td>'+g.overdue+'</td><td>'+xml(g.progress===null?"N/A":g.progress+"%")+'</td></tr>').join("")+'</tbody></table>';
 return '<!doctype html><html lang="en"><meta charset="utf-8"><title>MET Progress Report</title><style>@page{size:A4;margin:15mm}body{font:12px/1.5 Arial,sans-serif;color:#253041;max-width:900px;margin:24px auto;padding:0 12px}h1{font-size:25px;margin:4px 0}h2{font-size:15px;color:#ad235e;border-bottom:1px solid #ddd;padding-bottom:4px;margin-top:22px;break-after:avoid}p{margin:6px 0}li{margin-bottom:5px;overflow-wrap:anywhere;break-inside:avoid}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ddd;padding:5px;text-align:left}tr{break-inside:avoid}thead{display:table-header-group}.brand{color:#ad235e;font-weight:bold;border-top:4px solid #0dbab4;padding-top:12px}.note{color:#596171;font-size:10px}@media print{body{margin:0;padding:0}button{display:none}}</style><body><div class="brand">MET TRAVELS AND TOURS · DEMO</div><h1>Project Progress Report</h1><p>'+xml(r.scope)+'</p><p class="note">Generated '+xml(r.generated)+' | Manila date '+xml(r.today)+' | Revision '+r.revision+'</p><h2>Executive summary</h2><p>'+xml(executiveSummary(r))+'</p><p class="note">'+xml(reportBasis)+'</p>'+group("Projects",r.projects)+group("Departments",r.departments)+group("Employees",r.employees)+sections(r).map(s=>'<h2>'+xml(s.title)+' ('+s.rows.length+')</h2>'+(s.rows.length?'<ul>'+s.rows.map(x=>'<li>'+xml(rowDescription(x))+'</li>').join("")+'</ul>':'<p>None.</p>')).join("")+'</body></html>';
}
