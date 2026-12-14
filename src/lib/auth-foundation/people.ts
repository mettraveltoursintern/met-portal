import type { AuthConfig } from "./config";
import { verifyIdentity } from "./provider";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const specs={
 employees:{view:"employee_directory",fields:["id","employee_code","full_name","primary_department_id","status","row_version"]},
 departments:{view:"department_directory",fields:["id","code","name","active","row_version"]},
 positions:{view:"position_directory",fields:["id","department_id","code","title","active","row_version"]},
 assignments:{view:"employee_assignment_directory",fields:["id","employee_id","position_id","starts_on","ends_on","is_primary","row_version"]},
 reporting:{view:"reporting_directory",fields:["id","subordinate_assignment_id","supervisor_assignment_id","starts_on","ends_on","row_version"]}
} as const;
export type PeopleKind=keyof typeof specs;
export type PeopleRow=Record<string,string|number|boolean|null>;
export type PeopleResult={kind:PeopleKind;rows:PeopleRow[];truncated:boolean};
export function isPeopleKind(v:string):v is PeopleKind{return Object.prototype.hasOwnProperty.call(specs,v)}
function valid(field:string,value:unknown):value is string|number|boolean|null{
 if(field==="row_version")return typeof value==="number"&&Number.isSafeInteger(value)&&value>=1;
 if(field==="active"||field==="is_primary")return typeof value==="boolean";
 if(field==="primary_department_id"&&value===null)return true;
 if(field==="ends_on"&&value===null)return true;
 if(field==="id"||field.endsWith("_id"))return typeof value==="string"&&uuid.test(value);
 if(field==="starts_on"||field==="ends_on")return typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value));
 if(field==="status")return typeof value==="string"&&["active","inactive","on_leave","ended"].includes(value);
 return typeof value==="string"&&value.length>0&&value.length<=200;
}
export async function readPeople(config:AuthConfig,token:string,org:string,kind:PeopleKind,transport:typeof fetch=fetch):Promise<{ok:true;value:PeopleResult}|{ok:false;status:401|403|503}>{
 if(!uuid.test(org)||!isPeopleKind(kind))return {ok:false,status:403};
 const verified=await verifyIdentity(config,token,transport);
 if(!verified.ok)return verified;
 if(!verified.value.workspaces.some(w=>w.organization_id===org))return {ok:false,status:403};
 const spec=specs[kind];
 try{
  const query=new URLSearchParams({select:["organization_id",...spec.fields].join(","),organization_id:"eq."+org,order:"id.asc",limit:"101"});
  const response=await transport(config.provider+"/rest/v1/"+spec.view+"?"+query.toString(),{headers:{apikey:config.key,Authorization:"Bearer "+token,"Accept-Profile":"met_api"},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)});
  if(!response.ok)return {ok:false,status:response.status===401?401:503};
  const data:unknown=await response.json();
  if(!Array.isArray(data)||data.length>101)return {ok:false,status:503};
  const rows:PeopleRow[]=[];
  for(const item of data){
   if(!item||typeof item!=="object"||Array.isArray(item)||item.organization_id!==org)return {ok:false,status:503};
   const row:PeopleRow={};
   for(const field of spec.fields){
    const value:unknown=item[field];
    if(!valid(field,value))return {ok:false,status:503};
    row[field]=value;
   }
   rows.push(row);
  }
  return {ok:true,value:{kind,rows:rows.slice(0,100),truncated:rows.length>100}};
 }catch{return {ok:false,status:503}}
}
