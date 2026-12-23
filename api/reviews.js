'use strict';
const {check,sameOrigin,headers}=require('../lib/auth');
const API='https://dqgjlhiollstaymtdxbg.supabase.co/rest/v1/rpc/mcr_private_reviews';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
module.exports=async(req,res)=>{
 headers(res);
 if(!['GET','POST','PATCH','DELETE'].includes(req.method))return res.status(405).json({error:'Method not allowed'});
 if(!check(req))return res.status(401).json({error:'Login required'});
 if(req.method!=='GET'&&!sameOrigin(req))return res.status(403).json({error:'Origin rejected'});
 const token=process.env.MCR_DATA_TOKEN;
 if(!token)return res.status(503).json({error:'Review service unavailable'});
 const body=req.body&&typeof req.body==='object'?req.body:{};
 const args={p_token:token,p_action:req.method==='GET'?'list':req.method==='POST'?'add':req.method==='PATCH'?'mark':'remove'};
 if(req.method==='POST'){
  if(typeof body.article_id!=='string'||!UUID.test(body.article_id)||!Number.isSafeInteger(body.start_position)||!Number.isSafeInteger(body.end_position)||body.start_position<0||body.end_position<body.start_position||body.end_position-body.start_position>99)return res.status(400).json({error:'Invalid article or sentence range'});
  args.p_article_id=body.article_id;args.p_start_position=body.start_position;args.p_end_position=body.end_position;
 }else if(req.method!=='GET'){
  if(typeof body.id!=='string'||!UUID.test(body.id))return res.status(400).json({error:'Invalid review ID'});
  args.p_review_id=body.id;
 }
 try{
  const response=await fetch(API,{method:'POST',headers:{apikey:'sb_publishable_5HUTNHoRXxPRsJ2rL7HQrw_Z8expwby','Content-Type':'application/json'},body:JSON.stringify(args),signal:AbortSignal.timeout(14000)});
  if(!response.ok)return res.status(502).json({error:'Review database operation failed'});
  return res.status(200).json(await response.json());
 }catch{return res.status(502).json({error:'Review database unavailable'})}
};