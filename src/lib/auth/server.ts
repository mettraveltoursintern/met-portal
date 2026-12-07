import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authConfig } from "./config";

export async function serverClient(){
 const config=authConfig();if(!config)throw new Error("Authentication is not configured");
 const jar=await cookies();
 return createServerClient(config.url,config.key,{cookies:{getAll:()=>jar.getAll(),setAll(items){try{for(const {name,value,options} of items)jar.set(name,value,options);}catch{/* Proxy refreshes cookies in Server Components. */}}}});
}
export function adminClient(){
 const config=authConfig(),key=process.env.SUPABASE_SECRET_KEY;
 if(!config||!key)throw new Error("Account provisioning not configured");
 return createClient(config.url,key,{auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false}});
}
export type Membership={organization_id:string;user_id:string;display_name:string;email:string;access_level:"owner"|"member";active:boolean};
export type Organization={id:string;name:string};
export type MembershipPosition={organization_id:string;user_id:string;position_id:string};
export type Position={id:string;organization_id:string;title:string;department:string};
export async function requireWorkspace(){
 if(!authConfig())redirect("/login");
 const db=await serverClient();
 const {data:{user},error}=await db.auth.getUser();
 if(error||!user)redirect("/login");
 const {data:members,error:memberError}=await db.from("memberships").select("*").eq("user_id",user.id).eq("active",true);
 if(memberError||!members?.length)redirect("/access");
 const memberships=members as Membership[];
 const {data:orgs,error:orgError}=await db.from("organizations").select("id,name").in("id",memberships.map(m=>m.organization_id)).order("name");
 if(orgError||!orgs?.length)redirect("/access");
 const organizations=orgs as Organization[];
 const jar=await cookies();
 const organization=organizations.find(o=>o.id===jar.get("met-workspace")?.value)||organizations[0];
 const member=memberships.find(m=>m.organization_id===organization.id)!;
 return {db,user,member,organization,organizations};
}
export async function requireOwner(){
 const context=await requireWorkspace();
 if(context.member.access_level!=="owner")redirect("/settings");
 return context;
}
