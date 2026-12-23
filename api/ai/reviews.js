'use strict';
const crypto=require('node:crypto');
const {check,headers}=require('../../lib/auth');
function allowedByReadKey(req){
 const supplied=req.query?.key;
 const expected=process.env.MCR_AI_READ_TOKEN_SHA256;
 if(typeof supplied!=='string'||supplied.length<40||supplied.length>256||typeof expected!=='string'||!/^[0-9a-f]{64}$/.test(expected))return false;
 const digest=crypto.createHash('sha256').update(supplied,'utf8').digest();
 const reference=Buffer.from(expected,'hex');
 return crypto.timingSafeEqual(digest,reference);
}
module.exports=async(req,res)=>{
 headers(res);
 res.setHeader('Referrer-Policy','no-referrer');
 if(req.method!=='GET')return res.status(405).json({error:'Method not allowed'});
 if(!check(req)&&!allowedByReadKey(req))return res.status(401).json({error:'Login or valid read-only key required'});
 if(!process.env.MCR_DATA_TOKEN)return res.status(503).json({error:'Data service unavailable'});
 try{
  const r=await fetch('https://dqgjlhiollstaymtdxbg.supabase.co/rest/v1/rpc/mcr_private_reviews',{
   method:'POST',headers:{apikey:'sb_publishable_5HUTNHoRXxPRsJ2rL7HQrw_Z8expwby','Content-Type':'application/json'},
   body:JSON.stringify({p_token:process.env.MCR_DATA_TOKEN,p_action:'list'}),signal:AbortSignal.timeout(15000)
  });
  if(!r.ok)return res.status(502).json({error:'Review database unavailable'});
  const items=await r.json();
  const data={schema_version:1,source:'My Chunk Reader',exported_at:new Date().toISOString(),item_count:items.length,items};
  if(req.query.download==='1')res.setHeader('Content-Disposition','attachment; filename="my-chunk-reader-reviews.json"');
  return res.status(200).json(data);
 }catch{return res.status(502).json({error:'Review database unavailable'})}
};