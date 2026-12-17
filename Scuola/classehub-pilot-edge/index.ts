// Device possession is verified here. No user-provided fingerprint is accepted as actor.
Deno.serve(async (req:Request) => {
 const reply=(status:number,data:unknown)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
 if(req.method!=="POST"||Number(req.headers.get("content-length"))>1024)return reply(400,{});
 try {
  const {token,op,arg="",target=""}=await req.json();
  if(typeof token!=="string"||!/^[a-f0-9]{64}$/.test(token)||typeof op!=="string"||op.length>12||
     typeof arg!=="string"||arg.length>64||typeof target!=="string"||target.length>36)return reply(400,{});
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("classehub-trial-v1:"+token));
  const actor=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,"0")).join("");
  const key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const upstream=await fetch(Deno.env.get("SUPABASE_URL")+"/rest/v1/rpc/ch_trial_action",{
   method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},
   body:JSON.stringify({actor,op,arg,target})
  });
  if(!upstream.ok)return reply(upstream.status===400||upstream.status===409?409:503,{});
  return reply(200,await upstream.json())
 }catch{return reply(503,{})}
})
