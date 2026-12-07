import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { authConfig } from "@/lib/auth/config";

export async function proxy(request:NextRequest){
 const path=request.nextUrl.pathname;
 const publicPage=path==="/login"||path==="/access"||path.startsWith("/auth/");
 const config=authConfig();
 if(!config){
  if(publicPage)return NextResponse.next();
  return NextResponse.redirect(new URL("/login",request.url));
 }
 let response=NextResponse.next({request});
 const db=createServerClient(config.url,config.key,{cookies:{getAll:()=>request.cookies.getAll(),setAll(items){for(const {name,value} of items)request.cookies.set(name,value);response=NextResponse.next({request});for(const {name,value,options} of items)response.cookies.set(name,value,options);}}});
 const {data:{user},error}=await db.auth.getUser();
 if(!publicPage&&(!user||error)){
  const redirect=NextResponse.redirect(new URL("/login",request.url));
  for(const cookie of response.cookies.getAll())redirect.cookies.set(cookie);
  return redirect;
 }
 if(!publicPage&&user){
  const {data,error:membershipError}=await db.from("memberships").select("organization_id").eq("user_id",user.id).eq("active",true).limit(1);
  if(membershipError||!data?.length){
   const redirect=NextResponse.redirect(new URL("/access",request.url));
   for(const cookie of response.cookies.getAll())redirect.cookies.set(cookie);
   return redirect;
  }
 }
 response.headers.set("Cache-Control","private, no-store");
 return response;
}
export const config={matcher:["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"]};
