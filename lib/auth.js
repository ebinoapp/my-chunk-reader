'use strict';
const crypto = require('node:crypto');
const COOKIE='mcr_session';
function readCookie(req){const val=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='));return val?val.substring(COOKIE.length+1):''}
function hmac(value){return crypto.createHmac('sha256',process.env.MCR_SESSION_SECRET||'').update(value).digest('hex')}
function check(req){if(!process.env.MCR_SESSION_SECRET)return false;const cookie=readCookie(req);const m=/^(\d+)\.([0-9a-f]{64})$/.exec(cookie);if(!m)return false;const expiry=Number(m[1]);if(!Number.isSafeInteger(expiry)||Date.now()>expiry||expiry>Date.now()+31*86400000)return false;const a=Buffer.from(m[2],'hex'),b=Buffer.from(hmac(m[1]),'hex');return crypto.timingSafeEqual(a,b)}
function setCookie(res){const expiry=String(Date.now()+30*86400000);res.setHeader('Set-Cookie',COOKIE+'='+expiry+'.'+hmac(expiry)+'; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=2592000')}
function clearCookie(res){res.setHeader('Set-Cookie',COOKIE+'=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0')}
function sameOrigin(req){const origin=req.headers.origin;if(!origin)return true;try{return new URL(origin).host===req.headers.host&&new URL(origin).protocol==='https:'}catch{return false}}
function headers(res){res.setHeader('Cache-Control','private, no-store, max-age=0');res.setHeader('Vary','Cookie');res.setHeader('X-Content-Type-Options','nosniff')}
module.exports={check,setCookie,clearCookie,sameOrigin,headers};