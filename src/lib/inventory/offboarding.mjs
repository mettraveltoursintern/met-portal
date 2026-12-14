import {CONDITIONS,conditionOf,historyOf,changeCondition,changeCustody} from "./management.mjs";

export const CASE_KEY="met-demo-inventory-clearance-v1";
const normalize=value=>String(value||"").trim().toLowerCase();
const problemConditions=new Set(["Damaged","For repair","Unserviceable","Not assessed"]);
function note(value){const text=String(value||"").trim();if(!text||text.length>500)throw Error("Enter a reason or inspection note (1–500 characters).");return text;}
function events(row){try{return historyOf(row);}catch{return null;}}
export function assignedTo(row,employee){
 if(row.employeeId)return row.employeeId===employee.id;
 return Boolean(normalize(employee.name)&&normalize(row.assigned)===normalize(employee.name));
}
export function startCase(employee,assets,meta,reason){
 if(!employee.id||!meta.id||!meta.at||!meta.actor)throw Error("Missing clearance identity.");
 return {id:meta.id,employeeId:employee.id,startedAt:meta.at,status:"open",assetIds:assets.filter(r=>assignedTo(r,employee)).map(r=>r.id),reviews:{},events:[{...meta,action:"Started",note:note(reason)}]};
}
function releases(row,c,employee){
 const history=events(row);if(!history)return [];
 return history.filter(e=>e.kind==="assignment"&&e.from?.employeeId===employee.id&&e.to?.employeeId!==employee.id&&e.at>=c.startedAt);
}
export function checklist(c,employee,assets,quantity){
 const ids=new Set([...c.assetIds,...assets.filter(r=>assignedTo(r,employee)||releases(r,c,employee).length).map(r=>r.id)]);
 return [...ids].map(id=>{
  const row=assets.find(r=>r.id===id), review=c.reviews[id];
  if(!row)return {id,row:null,status:"Missing record",ready:false,eventId:"",condition:"Not assessed"};
  const condition=conditionOf(row), history=events(row);
  if(!history)return {id,row,status:"History needs review",ready:false,eventId:"",condition};
  if(assignedTo(row,employee)){
   const status=!row.employeeId?"Unlinked holder":quantity(row)!==1?"Grouped / unavailable":review?.missing?"Reported missing":"Outstanding";
   return {id,row,status,ready:false,eventId:"",condition};
  }
  const release=releases(row,c,employee).at(-1);
  // A changed holder or disappeared row is never proof of a physical return.
  if(!release)return {id,row,status:"Unverified release",ready:false,eventId:"",condition};
  const verified=release.offboardingCaseId===c.id&&CONDITIONS.includes(release.conditionAtReturn);
  const reviewed=review?.eventId===release.id&&review?.kind==="verified"&&CONDITIONS.includes(review.condition);
  if(!verified&&!reviewed)return {id,row,status:"Return verification required",ready:false,eventId:release.id,condition};
  const inspected=verified?release.conditionAtReturn:review.condition;
  const damage=problemConditions.has(inspected);
  const damageResolved=review?.eventId===release.id&&review?.damageResolved===true;
  return {id,row,status:damage&&!damageResolved?"Returned · condition review":"Returned",ready:!damage||damageResolved,eventId:release.id,condition:inspected};
 });
}
export function clearanceStatus(c,items){
 if(!c)return "Not started";
 if(c.status==="cancelled")return "Cancelled";
 if(items.some(i=>!i.ready))return c.status==="cleared"?"Review required":"Outstanding";
 return c.status==="cleared"?"Cleared":"Ready to clear";
}
export function updateCase(c,action,meta,reason,items,assetId="",condition=""){
 if(!meta.id||!meta.at||!meta.actor||c.events.some(e=>e.id===meta.id))throw Error("Invalid clearance event.");
 const description=note(reason), next={...c,reviews:{...c.reviews},events:[...c.events,{...meta,action,note:description,assetId:assetId||undefined}]};
 if(action==="Reopened"){if(c.status!=="cleared")throw Error("Only a cleared case can be reopened.");next.status="open";return next;}
 if(c.status!=="open")throw Error("Reopen the clearance case before making changes.");
 if(action==="Cleared"){if(items.some(i=>!i.ready))throw Error("Resolve every outstanding item before clearance.");next.status="cleared";next.assetIds=[...new Set([...c.assetIds,...items.map(i=>i.id)])];return next;}
 if(action==="Cancelled"){next.status="cancelled";return next;}
 const item=items.find(x=>x.id===assetId);
 if(!item||!item.row)throw Error("Asset record unavailable.");
 next.assetIds=[...new Set([...c.assetIds,...items.map(i=>i.id)])];
 const old=c.reviews[assetId];
 if(action==="Reported missing"){
  if(!["Outstanding","Reported missing"].includes(item.status))throw Error("Only an outstanding individual asset can be marked missing.");
  next.reviews[assetId]={missing:true};return next;
 }
 if(action==="Verified return"){
  if(item.status!=="Return verification required"||!item.eventId||!CONDITIONS.includes(condition))throw Error("Verify the physical return and select its observed condition.");
  next.reviews[assetId]={eventId:item.eventId,kind:"verified",condition,damageResolved:false};return next;
 }
 if(action==="Resolved condition"){
  if(item.status!=="Returned · condition review"||!item.eventId)throw Error("No returned condition issue to resolve.");
  next.reviews[assetId]={...(old?.eventId===item.eventId?old:{}),eventId:item.eventId,damageResolved:true};return next;
 }
 throw Error("Unsupported clearance action.");
}
export function returnAsset(c,employee,row,employees,quantity,condition,reason,meta){
 if(c.status!=="open"||row.employeeId!==employee.id||quantity!==1)throw Error("Return requires an open case and an individually assigned asset.");
 if(!CONDITIONS.includes(condition))throw Error("Select the observed condition.");
 const description=note(reason);
 const assessed=conditionOf(row)===condition?row:changeCondition(row,condition,description,{...meta,id:meta.id+"-condition"});
 const released=changeCustody(assessed,employees,[],{kind:"unassigned",id:""},description,meta);
 const history=historyOf(released);
 const last=history[history.length-1];
 return {...released,assetHistory:JSON.stringify([...history.slice(0,-1),{...last,offboardingCaseId:c.id,conditionAtReturn:condition}])};
}
