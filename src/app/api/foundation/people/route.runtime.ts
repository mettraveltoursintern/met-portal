import { NextRequest, NextResponse } from "next/server";
import { readAuthConfig } from "@/lib/auth-foundation/config";
import { protectedStaging } from "@/lib/auth-foundation/mode";
import { validToken } from "@/lib/auth-foundation/provider";
import { isPeopleKind,readPeople } from "@/lib/auth-foundation/people";
export async function GET(req:NextRequest){
 const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"private, no-store, max-age=0","Vary":"Cookie","X-Content-Type-Options":"nosniff"}});
 const config=protectedStaging?readAuthConfig(process.env):null;
 if(!config||req.nextUrl.origin!==config.origin)return reply({error:"Unavailable."},503);
 const token=req.cookies.get("__Host-met-foundation")?.value;
 if(!validToken(token))return reply({error:"Sign-in required."},401);
 const org=req.nextUrl.searchParams.get("organization")??"";
 const kind=req.nextUrl.searchParams.get("kind")??"";
 if(!isPeopleKind(kind))return reply({error:"Invalid directory."},400);
 const result=await readPeople(config,token,org,kind);
 return result.ok?reply(result.value):reply({error:result.status===403?"Workspace not authorized.":result.status===401?"Sign-in required.":"Directory unavailable."},result.status);
}
