import { NextRequest, NextResponse } from "next/server";
import { readAuthConfig } from "@/lib/auth-foundation/config";
import { protectedStaging } from "@/lib/auth-foundation/mode";
import { validToken } from "@/lib/auth-foundation/provider";
import { readDirectory } from "@/lib/auth-foundation/memberships";
export async function GET(req:NextRequest){
 const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"private, no-store, max-age=0","Vary":"Cookie","X-Content-Type-Options":"nosniff"}});
 const config=protectedStaging?readAuthConfig(process.env):null;
 if(!config||req.nextUrl.origin!==config.origin) return reply({error:"Unavailable."},503);
 const token=req.cookies.get("__Host-met-foundation")?.value;
 if(!validToken(token)) return reply({error:"Sign-in required."},401);
 const org=req.nextUrl.searchParams.get("organization")??"";
 const result=await readDirectory(config,token,org);
 return result.ok?reply(result.value):reply({error:result.status===403?"Directory not authorized.":result.status===401?"Sign-in required.":"Directory unavailable."},result.status);
}
