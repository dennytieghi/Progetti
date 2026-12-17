import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { page } from "./page-content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const cookie = "__Host-classehub-test";
const headers = {"Cache-Control":"private, no-store, max-age=0","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex, nofollow"};
const json=(data:unknown,status=200)=>NextResponse.json(data,{status,headers});
const error=(status:number)=>json({error:true},status);
const origins=new Set(["https://test.checlasse.it","https://classehub-pilota.vercel.app"]);
const valid=(s:string)=>/^[a-f0-9]{64}$/.test(s);
export async function GET(req:NextRequest){
 if(req.nextUrl.searchParams.has("stato")){
  try{
   const r=await backend(randomBytes(32).toString("hex"),"status","","");
   if(r.ok&&(await r.json()).role==="guest")return json({ok:true});
  }catch{}
  return error(503)
 }
 const nonce=randomBytes(18).toString("base64");
 return new Response(page.replaceAll("NONCE_VALUE",nonce),{headers:{
  ...headers,"Content-Type":"text/html; charset=utf-8",
  "Content-Security-Policy":"default-src 'none'; script-src 'nonce-"+nonce+"'; style-src 'nonce-"+nonce+"'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; object-src 'none'",
 }});
}
const actions=new Set(["status","pair","forget","read","notice","vote","toggle","pay","add","link","remove","unlink","close","leave","confirm","reject"]);
export async function POST(req:NextRequest){
 const origin=req.headers.get("origin")||"";
 if(!origins.has(origin)||new URL(origin).host!==req.headers.get("host")||
    req.headers.get("content-type")!=="application/json"||req.headers.get("x-ch")!=="test")return error(403);
 if(Number(req.headers.get("content-length"))>1024)return error(413);
 try{
  const {op,arg="",target=""}=await req.json();
  if(!actions.has(op)||typeof arg!=="string"||arg.length>64||typeof target!=="string"||target.length>36)return error(400);
  const old=req.cookies.get(cookie)?.value||"";
  if(op==="forget"){
   const res=json({role:"start"});
   res.cookies.set(cookie,"",{maxAge:0,httpOnly:true,secure:true,sameSite:"strict",path:"/"});
   return res
  }
  if(!valid(old)&&op!=="pair")return json({role:"start"});
  const token=valid(old)?old:randomBytes(32).toString("hex");
  const result=await backend(token,op,arg,target);
  if(!result.ok)return error(result.status===409?409:503);
  const data=await result.json();
  if(data.role==="guest")data.pair=createHash("sha256").update("classehub-trial-v1:"+token).digest("hex");
  const res=json(data);
  if(!valid(old)||data.role==="closed")res.cookies.set(cookie,data.role==="closed"?"":token,{httpOnly:true,secure:true,sameSite:"strict",path:"/",maxAge:data.role==="closed"?0:604800});
  return res
 }catch{return error(503)}
}

async function backend(token:string,op:string,arg:string,target:string){
  const key=process.env.CH_TRIAL_ANON_JWT;
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,"");
  if(!key||url!=="https://vpxsbnywwnlryzfhsrcs.supabase.co")throw Error("config");
  return fetch(url+"/functions/v1/classehub-trial",{
   method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+key,apikey:key},
   cache:"no-store",signal:AbortSignal.timeout(12000),
   body:JSON.stringify({token,op:op==="pair"?"status":op,arg,target})
  });
}
