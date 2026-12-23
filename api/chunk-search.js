'use strict';
const {check,headers}=require('../lib/auth');
module.exports=async(req,res)=>{
 headers(res);
 if(req.method!=='GET')return res.status(405).json({error:'Method not allowed'});
 if(!check(req))return res.status(401).json({error:'Login required'});
 const q=req.query?.q;
 const offset=Number(req.query?.offset||0);
 if(typeof q!=='string'||q.length>80||!/^[A-Za-z][A-Za-z '\-]{0,79}$/.test(q.trim())||!Number.isSafeInteger(offset)||offset<0||offset>100000)return res.status(400).json({error:'Invalid search'});
 const token=process.env.MCR_DATA_TOKEN;
 if(!token)return res.status(503).json({error:'Search service unavailable'});
 try{
 const r=await fetch('https://dqgjlhiollstaymtdxbg.supabase.co/rest/v1/rpc/mcr_private_chunk_search',{method:'POST',headers:{'Content-Type':'application/json',apikey:'sb_publishable_5HUTNHoRXxPRsJ2rL7HQrw_Z8expwby'},body:JSON.stringify({p_token:token,p_query:q.trim(),p_offset:offset}),signal:AbortSignal.timeout(12000)});
 if(!r.ok)return res.status(502).json({error:'Search database unavailable'});
 const hits=await r.json();
 if(!Array.isArray(hits))return res.status(502).json({error:'Search response invalid'});
 return res.status(200).json({items:hits.slice(0,100),has_more:hits.length>100});
 }catch{return res.status(502).json({error:'Search database unavailable'})}
};