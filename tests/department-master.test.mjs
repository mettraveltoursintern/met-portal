import test from "node:test";
import assert from "node:assert/strict";
import {departmentDefaults,reconcileDepartments,activeDepartmentNames} from "../src/lib/demo/departments.mjs";
import {changeCustody,holderLabel} from "../src/lib/inventory/management.mjs";
const required=["HR & Admin","Sourcing & Events","Corporate","Services & Brand","Compliance"];
test("fresh defaults contain the exact department names already used by sample employees",()=>{
 const names=activeDepartmentNames(departmentDefaults);
 for(const name of required)assert.ok(names.includes(name));
 for(const name of ["Operations","Marketing","Administration","Finance","HR"])assert.ok(names.includes(name));
 assert.equal(new Set(names).size,10);
 assert.deepEqual(reconcileDepartments(departmentDefaults),departmentDefaults);
});
test("older saved lists gain missing labels without overwriting custom or archived records",()=>{
 const rows=[{id:"hr",name:"HR",active:false,description:"Archived original"},{id:"custom",name:"QA Department",active:true,description:"Keep"}];
 const next=reconcileDepartments(rows);
 assert.deepEqual(next.slice(0,2),rows);assert.equal(rows.length,2);
 for(const name of required)assert.ok(activeDepartmentNames(next).includes(name));
 assert.ok(!activeDepartmentNames(next).includes("HR"));
 assert.deepEqual(reconcileDepartments(next),next);
});
test("manually added or archived matching department keeps ID, casing, status and description",()=>{
 const existing={id:"manual",name:"HR & Admin",description:"User created",active:false};
 const next=reconcileDepartments([existing]);
 assert.equal(next.filter(x=>x.name==="HR & Admin").length,1);
 assert.deepEqual(next.find(x=>x.id==="manual"),{...existing,demoDefaultId:"hr-admin"});
 assert.ok(!activeDepartmentNames(next).includes("HR & Admin"));
 const renamed=next.map(x=>x.id==="manual"?{...x,name:"People and Administration"}:x);
 assert.deepEqual(reconcileDepartments(renamed),renamed);
});
test("case insensitive matching avoids duplicate proposed label, stable default ID survives rename",()=>{
 const next=reconcileDepartments([{id:"manual",name:" hr & admin ",active:true,description:""},{id:"compliance",name:"Quality team",active:true,description:""}]);
 assert.equal(next.filter(x=>x.name.trim().toLowerCase()==="hr & admin").length,1);
 assert.ok(!next.some(x=>x.name==="Compliance"));
});
test("inventory uses active master labels for new direct department assignments",()=>{
 const records=reconcileDepartments(departmentDefaults.map(d=>d.id==="compliance"?{...d,active:false}:d));
 const names=activeDepartmentNames(records);
 const asset={id:"qa",code:"QA-001",employeeId:"",department:"",assigned:"",assetHistory:"[]"};
 const meta={id:"event",at:"2026-12-15T00:00:00Z",actor:"Demo administrator"};
 const next=changeCustody(asset,[],names,{kind:"department",id:"HR & Admin"},"QA assignment",meta);
 assert.equal(holderLabel(next,[]),"HR & Admin");assert.equal(next.code,asset.code);
 assert.throws(()=>changeCustody(asset,[],names,{kind:"department",id:"Compliance"},"QA assignment",meta),/Select a department/);
});
