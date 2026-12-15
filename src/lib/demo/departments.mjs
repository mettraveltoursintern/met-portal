// Proposed demo labels only. Do not infer that similar names represent the same department.
const legacy=[
 ["operations","Operations"],["marketing","Marketing"],["administration","Administration"],["finance","Finance"],["hr","HR"]
];
const additions=[
 ["sourcing-events","Sourcing & Events"],["corporate","Corporate"],["hr-admin","HR & Admin"],["services-brand","Services & Brand"],["compliance","Compliance"]
];
const asDepartment=([id,name])=>({id,name,description:"Proposed demo department",active:true});
export const departmentDefaults=[...legacy,...additions].map(asDepartment);
const normalize=name=>String(name||"").trim().toLowerCase();

// Keep old browser records, custom names, descriptions and archived status.
// A pre-existing matching name is adopted without changing its ID. Remember
// the default association when it is later saved, so renaming it won't
// silently recreate the previous department.
export function reconcileDepartments(rows){
 let next=rows;
 for(const [id,name] of additions){
  const match=next.findIndex(row=>row.id===id||row.demoDefaultId===id);
  if(match>=0)continue;
  const sameName=next.findIndex(row=>normalize(row.name)===normalize(name));
  if(sameName>=0){
   next=next.map((row,i)=>i===sameName?{...row,demoDefaultId:id}:row);
   continue;
  }
  next=[...next,asDepartment([id,name])];
 }
 return next;
}
export function activeDepartmentNames(rows){
 return Array.from(new Set(rows.filter(row=>row.active).map(row=>row.name).filter(Boolean)));
}
