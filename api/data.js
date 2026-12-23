'use strict';
const {check,headers}=require('../lib/auth');
module.exports=async(req,res)=>{
 headers(res);if(req.method!=='GET')return res.status(405).json({error:'Method not allowed'});
 if(!check(req))return res.status(401).json({error:'Login required'});
 const resource=req.query.resource;
 if(!['articles','chunks','quiz_questions'].includes(resource))return res.status(400).json({error:'Invalid resource'});
 let article=null;
 if(resource!=='articles'){const id=req.query.article_id;if(typeof id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))return res.status(400).json({error:'Invalid article'});article=id}
 const offset=Math.max(0,Math.min(10000,Number(req.query.offset)||0));
 const secret=process.env.MCR_DATA_TOKEN;if(!secret)return res.status(503).json({error:'Data service unavailable'});
 try{
  const r=await fetch('https://dqgjlhiollstaymtdxbg.supabase.co/rest/v1/rpc/mcr_private_read',{method:'POST',headers:{'Content-Type':'application/json','apikey':'sb_publishable_5HUTNHoRXxPRsJ2rL7HQrw_Z8expwby'},body:JSON.stringify({p_token:secret,p_resource:resource,p_article_id:article,p_offset:offset}),signal:AbortSignal.timeout(12000)});
  if(!r.ok)return res.status(502).json({error:'Database request failed'});
  return res.status(200).json(await r.json());
 }catch{return res.status(502).json({error:'Database unavailable'})}
};