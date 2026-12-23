'use strict';
const {check,sameOrigin,headers}=require('../lib/auth');
module.exports=async(req,res)=>{
 headers(res);
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 if(!check(req))return res.status(401).json({error:'ログインが必要です'});
 if(!sameOrigin(req))return res.status(403).json({error:'送信元が一致しません'});
 let data=req.body;
 if(typeof data==='string'){try{data=JSON.parse(data)}catch{return res.status(400).json({error:'JSONの解析に失敗しました'})}}
 if(!data||typeof data!=='object'||Array.isArray(data))return res.status(400).json({error:'JSONの形式が正しくありません'});
 const raw=JSON.stringify(data);
 if(Buffer.byteLength(raw,'utf8')>250000)return res.status(413).json({error:'ファイルが大きすぎます（250KBまで）'});
 if(data.schema_version!==1||!data.article||!Array.isArray(data.chunks)||!Array.isArray(data.questions))return res.status(400).json({error:'schema_version、article、chunks、questionsを確認してください'});
 if(!process.env.MCR_DATA_TOKEN)return res.status(503).json({error:'登録サービスの設定がありません'});
 try{
  const response=await fetch('https://dqgjlhiollstaymtdxbg.supabase.co/rest/v1/rpc/mcr_private_import',{method:'POST',headers:{'Content-Type':'application/json','apikey':'sb_publishable_5HUTNHoRXxPRsJ2rL7HQrw_Z8expwby'},body:JSON.stringify({p_token:process.env.MCR_DATA_TOKEN,p_document:data}),signal:AbortSignal.timeout(18000)});
  if(!response.ok){
   let detail='';
   try{const error=await response.json();detail=String(error.message||error.error||'').slice(0,300)}catch{}
   if(/duplicate article|duplicate.*source text/i.test(detail))return res.status(409).json({error:'既存の教材と重複しています'});
   return res.status(502).json({error:'登録エラー',detail:detail||'データベースへの登録に失敗しました'});
  }
  const article=await response.json();
  return res.status(201).json({article});
 }catch(e){return res.status(502).json({error:'登録エラー',detail:'データベースに接続できませんでした'})}
};