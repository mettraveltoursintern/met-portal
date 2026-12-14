// Pure inventory demo domain logic. No new inventory master or local store.
export const CONDITIONS=["Good","Fair","Damaged","For repair","Unserviceable"];
export const REPAIR_STATES=["Reported","In progress","Completed","Cancelled"];
export const conditionOf=row=>CONDITIONS.includes(row.condition)?row.condition:"Not assessed";
export const custodyOf=row=>({employeeId:row.employeeId||"",department:row.department||"",assigned:row.assigned||""});
export const hasCustody=row=>Boolean(row.employeeId||row.department||(row.assigned&&row.assigned.toLowerCase()!=="unassigned"));
export function holderLabel(row,employees){
 if(row.employeeId)return employees.find(e=>e.id===row.employeeId)?.name||"Unresolved employee ("+row.employeeId+")";
 if(row.department)return row.department;
 return row.assigned&&row.assigned.toLowerCase()!=="unassigned"?row.assigned:"Unassigned";
}
export function lookupAsset(rows,value){
 const code=value.trim().toUpperCase();
 if(!code||code.length>128)return {id:"",error:"Enter a valid asset reference."};
 const matches=rows.filter(r=>r.code&&r.code.toUpperCase()===code);
 return matches.length===1?{id:matches[0].id,error:""}:{id:"",error:matches.length?"Duplicate reference; ask the inventory custodian to resolve it.":"Asset not found in this browser's inventory."};
}
export function historyOf(row){
 if(!row.assetHistory)return [];
 const data=JSON.parse(row.assetHistory);
 if(!Array.isArray(data)||data.some(e=>!e||typeof e.id!=="string"||typeof e.at!=="string"||!["assignment","condition","repair"].includes(e.kind)||typeof e.actor!=="string"||typeof e.reason!=="string"||typeof e.before!=="string"||typeof e.after!=="string"||(e.kind==="repair"&&(typeof e.repairId!=="string"||typeof e.date!=="string"||!REPAIR_STATES.includes(e.after)||typeof e.cost!=="string"))))throw Error("Invalid inventory history");
 return data;
}
export function repairCases(row){
 const cases=new Map();
 for(const event of historyOf(row))if(event.kind==="repair")cases.set(event.repairId,event);
 return [...cases.values()].reverse();
}
function requireNote(note){const reason=note.trim();if(!reason||reason.length>500)throw Error("Enter a reason or description (1–500 characters).");return reason;}
function append(row,change,meta,fields){
 const history=historyOf(row);
 if(!meta.id||history.some(e=>e.id===meta.id)||!meta.at||!meta.actor)throw Error("Invalid history event.");
 return {...row,...fields,assetHistory:JSON.stringify([...history,{...meta,...change}])};
}
export function changeCustody(row,employees,departments,target,note,meta){
 let next={employeeId:"",department:"",assigned:""};
 if(target.kind==="employee"){
  const e=employees.find(x=>x.id===target.id&&["active","on-leave"].includes(x.status));
  if(!e)throw Error("Select an active employee.");
  next={employeeId:e.id,department:e.department||"",assigned:""};
 }else if(target.kind==="department"){
  if(!departments.includes(target.id)||!target.id)throw Error("Select a department.");
  next.department=target.id;
 }else if(target.kind!=="unassigned")throw Error("Select a valid custodian.");
 const previous=custodyOf(row);
 if(JSON.stringify(previous)===JSON.stringify(next)||(!hasCustody(row)&&target.kind==="unassigned"))throw Error("Custody has not changed.");
 return append(row,{kind:"assignment",reason:requireNote(note),before:holderLabel(row,employees),after:holderLabel(next,employees),from:previous,to:next},meta,next);
}
export function changeCondition(row,value,note,meta){
 if(!CONDITIONS.includes(value))throw Error("Select a valid condition.");
 if(conditionOf(row)===value)throw Error("Condition has not changed.");
 return append(row,{kind:"condition",reason:requireNote(note),before:conditionOf(row),after:value},meta,{condition:value});
}
export function logRepair(row,input,meta,today){
 const {repairId,date,status,cost,description}=input;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date+"T00:00:00Z"))||new Date(date+"T00:00:00Z").toISOString().slice(0,10)!==date||date>today)throw Error("Select a valid repair date, not in the future.");
 if(!REPAIR_STATES.includes(status))throw Error("Select a valid repair status.");
 if(cost!==""&&(!/^\d{1,9}(\.\d{1,2})?$/.test(cost)||!Number.isFinite(Number(cost))))throw Error("Enter a nonnegative PHP cost with up to two decimals.");
 const old=repairId?repairCases(row).find(e=>e.repairId===repairId):null;
 if(repairId&&!old)throw Error("Repair case no longer exists.");
 if(old&&(old.after==="Completed"||old.after==="Cancelled"))throw Error("Closed repair cases cannot be changed; create a new case.");
 if(old&&date<old.date)throw Error("Follow-up date cannot precede the previous entry.");
 if(old&&old.after==="In progress"&&status==="Reported")throw Error("Repair cannot return to Reported.");
 const id=repairId||meta.id;
 return append(row,{kind:"repair",repairId:id,date,cost,reason:requireNote(description),before:old?.after||"New repair case",after:status},meta,{});
}
