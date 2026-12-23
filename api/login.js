'use strict';
const crypto=require('node:crypto');
const {setCookie,sameOrigin,headers}=require('../lib/auth');
module.exports=async(req,res)=>{
 headers(res);
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 if(!sameOrigin(req))return res.status(403).json({error:'Origin rejected'});
 const input=req.body?.password;
 if(typeof input!=='string'||input.length<1||input.length>256)return res.status(400).json({error:'Invalid password'});
 const saved=process.env.MCR_PASSWORD_HASH||'';
 const [salt,hash]=saved.split(':');
 if(!salt||!hash||!/^[0-9a-f]{32}$/.test(salt)||!/^[0-9a-f]{64}$/.test(hash))return res.status(503).json({error:'Authentication unavailable'});
 try{const expected=Buffer.from(hash,'hex');const actual=crypto.scryptSync(input,Buffer.from(salt,'hex'),32,{N:16384,r:8,p:1,maxmem:32*1024*1024});if(!crypto.timingSafeEqual(expected,actual))return res.status(401).json({error:'パスワードが違います'});setCookie(res);return res.status(200).json({ok:true})}catch{return res.status(503).json({error:'Authentication unavailable'})}
};