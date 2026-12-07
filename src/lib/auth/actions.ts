"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authConfig } from "./config";
import { serverClient,adminClient,requireWorkspace,requireOwner } from "./server";
const value=(form:FormData,key:string)=>String(form.get(key)||"").trim();
function message(path:string,status:string):never{return redirect(path+"?message="+encodeURIComponent(status));}
const uuid=(v:string)=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export async function login(form:FormData){
 if(!authConfig())message("/login","Authentication is not configured.");
 const email=value(form,"email"),password=String(form.get("password")||"");
 if(!email||!password)message("/login","Enter your email and password.");
 const db=await serverClient();
 const {error}=await db.auth.signInWithPassword({email,password});
 if(error)message("/login","Unable to sign in. Check your credentials or contact your administrator.");
 redirect("/");
}
export async function logout(){
 if(authConfig()){const db=await serverClient();await db.auth.signOut({scope:"local"});}
 (await cookies()).delete("met-workspace");redirect("/login");
}
export async function selectWorkspace(form:FormData){
 const context=await requireWorkspace(),id=value(form,"organization");
 if(!context.organizations.some(o=>o.id===id))redirect("/");
 (await cookies()).set("met-workspace",id,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/"});
 revalidatePath("/","layout");redirect("/");
}
export async function confirmInvite(form:FormData){
 const token_hash=value(form,"token_hash");
 if(!authConfig()||!token_hash||token_hash.length>512)message("/login","Invitation is invalid or expired.");
 const db=await serverClient();
 const {error}=await db.auth.verifyOtp({token_hash,type:"invite"});
 if(error)message("/login","Invitation is invalid or expired. Contact your administrator.");
 redirect("/auth/set-password");
}
export async function setPassword(form:FormData){
 const {db}=await requireWorkspace();
 const password=String(form.get("password")||""),confirmation=String(form.get("confirmation")||"");
 if(password.length<12||password!==confirmation)message("/auth/set-password","Use at least 12 characters and enter the same password twice.");
 const {error}=await db.auth.updateUser({password});
 if(error)message("/auth/set-password","Password could not be updated. Try again or contact your administrator.");
 redirect("/");
}
const team="/settings/team";
function positionIds(form:FormData){
 const ids=Array.from(new Set(form.getAll("positions").map(x=>String(x))));
 if(ids.some(x=>!uuid(x)))message(team,"Choose valid positions.");
 return ids;
}
export async function createPosition(form:FormData){
 const {db,organization}=await requireOwner();
 const title=value(form,"title"),department=value(form,"department");
 if(!title||title.length>120||department.length>120)message(team,"Enter a valid position and department.");
 const {error}=await db.from("positions").insert({organization_id:organization.id,title,department});
 if(error)message(team,"Could not create position. Check for duplicates.");
 revalidatePath(team);message(team,"Position added.");
}
export async function editPosition(form:FormData){
 const {db,organization}=await requireOwner();
 const id=value(form,"id"),title=value(form,"title"),department=value(form,"department");
 if(!uuid(id)||!title||title.length>120||department.length>120)message(team,"Invalid position.");
 const {data,error}=await db.from("positions").update({title,department}).eq("id",id).eq("organization_id",organization.id).select("id").maybeSingle();
 if(error||!data)message(team,"Could not update position.");
 revalidatePath(team);message(team,"Position updated.");
}
export async function addMember(form:FormData){
 const {db,organization}=await requireOwner();
 const name=value(form,"name"),email=value(form,"email").toLowerCase(),positions=positionIds(form);
 if(!name||name.length>150||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))message(team,"Enter a valid name and email.");
 if(positions.length){const {data,error}=await db.from("positions").select("id").eq("organization_id",organization.id).in("id",positions);if(error||data?.length!==positions.length)message(team,"Choose positions in this organization.");}
 if(!process.env.SUPABASE_SECRET_KEY||!process.env.MET_APP_URL)message(team,"Account provisioning has not been configured.");
 const admin=adminClient();
 const {data:existing,error:lookupError}=await admin.from("account_directory").select("user_id,email").eq("email",email).maybeSingle();
 if(lookupError)message(team,"Account lookup failed. Contact your administrator.");
 let id=existing?.user_id as string|undefined;
 let verifiedEmail=existing?.email as string|undefined;
 if(!id){
  const {data,error}=await admin.auth.admin.inviteUserByEmail(email,{redirectTo:new URL("/auth/confirm",process.env.MET_APP_URL!).toString()});
  if(error||!data.user)message(team,"Invitation could not be sent. Check the address and email configuration.");
  id=data.user.id;verifiedEmail=data.user.email||email;
 }
 const {error}=await db.rpc("add_workspace_member",{p_org:organization.id,p_user:id,p_name:name,p_email:verifiedEmail||email,p_positions:positions});
 if(error)message(team,"Membership not added. The account may already exist in this workspace, or an invitation may have been sent without membership. Retry or contact your administrator.");
 revalidatePath(team);message(team,existing?"Existing account added to this workspace.":"Invitation sent and membership added.");
}
export async function editMember(form:FormData){
 const {db,organization}=await requireOwner();
 const id=value(form,"id"),name=value(form,"name"),positions=positionIds(form),active=value(form,"active")==="true";
 if(!uuid(id)||!name||name.length>150)message(team,"Invalid membership details.");
 const {error}=await db.rpc("edit_workspace_member",{p_org:organization.id,p_user:id,p_name:name,p_active:active,p_positions:positions});
 if(error)message(team,"Could not update membership. Check positions and membership status; owners cannot deactivate themselves.");
 revalidatePath(team);message(team,"Membership updated.");
}
