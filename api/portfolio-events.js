import {createHmac} from 'node:crypto';
const ORIGINS=new Set(['https://firozshaik.in','https://www.firozshaik.in']);
const reply=(status,data)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export default {async fetch(request){
 if(request.method!=='POST')return reply(405,{error:'Method not allowed'});
 const origin=request.headers.get('origin');
 if(!ORIGINS.has(origin)||request.headers.get('sec-fetch-site')==='cross-site')return reply(403,{error:'Invalid origin'});
 if(process.env.VERCEL_ENV!=='production')return new Response(null,{status:204});
 const {FIROZ_ANALYTICS_SERVICE_TOKEN:token,FIROZ_ANALYTICS_INGEST_KEY:key,FIROZ_ANALYTICS_ORIGIN:service}=process.env;
 if(!token||!key||service!=='https://firoz-analytics-studio.nutmegsole1024.chatgpt.site')return reply(503,{error:'Collection unavailable'});
 if(Number(request.headers.get('content-length')||0)>24000)return reply(413,{error:'Payload too large'});
 const ua=request.headers.get('user-agent')||'';
 if(/bot\b|crawler|spider|headless|lighthouse|pagespeed/i.test(ua)||request.headers.get('dnt')==='1'||request.headers.get('sec-gpc')==='1')return new Response(null,{status:204});
 try{
  const raw=await request.text();if(raw.length>24000)return reply(413,{error:'Payload too large'});
  const input=JSON.parse(raw);if(!Array.isArray(input.events)||!input.events.length||input.events.length>25)return reply(400,{error:'Invalid batch'});
  const ip=request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()||request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'unknown';
  const client_hash=createHmac('sha256',key).update(new Date().toISOString().slice(0,10)+':'+ip).digest('hex');
  const country=request.headers.get('x-vercel-ip-country')||'Unknown';
  const body=JSON.stringify({events:input.events,client_hash,country});
  const time=String(Date.now()),signature=createHmac('sha256',key).update(time+'.'+body).digest('hex');
  const response=await fetch(service+'/api/collect',{method:'POST',headers:{'Content-Type':'application/json','OAI-Sites-Authorization':'Bearer '+token,'x-ingest-time':time,'x-ingest-signature':signature},body,redirect:'error',signal:AbortSignal.timeout(8000)});
  if(!response.ok)return reply(response.status===429?429:503,{error:'Collection temporarily unavailable'});
  return new Response(null,{status:204});
 }catch{return reply(503,{error:'Collection temporarily unavailable'})}
}};
