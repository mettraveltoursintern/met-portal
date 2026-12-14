import type { AuthConfig } from "./config";
import { verifyIdentity } from "./provider";
export type MembershipDirectory = {
  canManage: boolean; canInvite: boolean;
  members: { id: string; employee_id: string | null; status: string; row_version: number }[];
  invitations: { id: string; email: string; status: string; expires_at: string; row_version: number }[];
  truncated: boolean;
};
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
export async function readDirectory(config: AuthConfig, token: string, org: string, transport: typeof fetch = fetch): Promise<{ok:true;value:MembershipDirectory}|{ok:false;status:401|403|503}> {
 if (!uuid.test(org)) return {ok:false,status:403};
 const checked = await verifyIdentity(config,token,transport);
 if (!checked.ok) return checked;
 if (!checked.value.workspaces.some(w=>w.organization_id===org)) return {ok:false,status:403};
 async function rows(view:string, select:string, order:string, limit:number) {
   const q=new URLSearchParams({select,organization_id:"eq."+org,order,limit:String(limit)});
   const r=await transport(config.provider+"/rest/v1/"+view+"?"+q.toString(),{headers:{apikey:config.key,Authorization:"Bearer "+token,"Accept-Profile":"met_api"},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)});
   if(!r.ok) throw Error("Directory unavailable");
   const data:unknown=await r.json();
   if(!Array.isArray(data)||data.length>limit||data.some(row=>!obj(row)||row.organization_id!==org)) throw Error("Unexpected directory projection");
   return data as Record<string,unknown>[];
 }
 try {
   const access=await rows("membership_access","organization_id,can_manage,can_invite","organization_id.asc",1);
   if(access.length!==1 || typeof access[0].can_manage!=="boolean" || typeof access[0].can_invite!=="boolean") return {ok:false,status:403};
   const canManage=access[0].can_manage,canInvite=access[0].can_invite;
   if(!canManage&&!canInvite) return {ok:false,status:403};
   const [members,invitations]=await Promise.all([
     canManage?rows("membership_directory","id,organization_id,employee_id,status,row_version","id.asc",101):[],
     canInvite?rows("invitation_directory","id,organization_id,email,status,expires_at,row_version","id.asc",101):[]
   ]);
   const version=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=1;
   const id=(v:unknown):v is string=>typeof v==="string"&&uuid.test(v);
   const result:MembershipDirectory={canManage,canInvite,members:[],invitations:[],truncated:members.length>100||invitations.length>100};
   for(const r of members.slice(0,100)){
     if(!id(r.id)||!(r.employee_id===null||id(r.employee_id))||typeof r.status!=="string"||!["invited","active","suspended","ended"].includes(r.status)||!version(r.row_version)) throw Error("Invalid member");
     result.members.push({id:r.id,employee_id:r.employee_id,status:r.status,row_version:r.row_version});
   }
   for(const r of invitations.slice(0,100)){
     if(!id(r.id)||typeof r.email!=="string"||r.email.length>254||typeof r.status!=="string"||!["pending","accepted","revoked","expired"].includes(r.status)||typeof r.expires_at!=="string"||!Number.isFinite(Date.parse(r.expires_at))||!version(r.row_version)) throw Error("Invalid invitation");
     result.invitations.push({id:r.id,email:r.email,status:r.status,expires_at:r.expires_at,row_version:r.row_version});
   }
   // Recheck current authorization after directory queries; no stale client role.
   const fresh=await rows("membership_access","organization_id,can_manage,can_invite","organization_id.asc",1);
   if(fresh.length!==1||fresh[0].can_manage!==canManage||fresh[0].can_invite!==canInvite) return {ok:false,status:403};
   return {ok:true,value:result};
 }catch{return {ok:false,status:503}}
}
