// BoxGrid Cloudflare Workers + D1 port. Never trust externally supplied identity headers.
import {api, identity} from "./index.mjs";
const now=()=>Date.now();
const b64url=bytes=>btoa(String.fromCharCode(...bytes)).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
const decode64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
const encoder=new TextEncoder(),decoder=new TextDecoder();
const token=()=>b64url(crypto.getRandomValues(new Uint8Array(32)));
const sha=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(s))),v=>v.toString(16).padStart(2,'0')).join('');
const base64sha=async s=>b64url(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(s))));
const same=(a,b)=>{if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let v=0;for(let i=0;i<a.length;i++)v|=a.charCodeAt(i)^b.charCodeAt(i);return v===0};
const emailFormat=v=>v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
function configFromEnv(env){
  const owner=String(env.BOXGRID_OWNER_EMAIL||'').trim().toLowerCase(),origin=new URL(env.APP_ORIGIN||'');
  if(origin.protocol!=='https:'||origin.pathname!=='/'||origin.username||origin.password||origin.search||origin.hash||!emailFormat(owner)||!env.GOOGLE_CLIENT_ID||!env.GOOGLE_CLIENT_SECRET||!env.DB||!env.ASSETS)throw Error('configuration');
  return {origin:origin.origin,owner,clientId:env.GOOGLE_CLIENT_ID,clientSecret:env.GOOGLE_CLIENT_SECRET};
}
const cookieMap=req=>Object.fromEntries((req.headers.get('cookie')||'').split(';').map(c=>c.trim()).filter(c=>c.includes('=')).map(c=>{const i=c.indexOf('=');return [c.slice(0,i),c.slice(i+1)]}));
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
function pageError(text, status=400){
  return new Response('<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BoxGrid · Đăng nhập</title><style>body{font:16px system-ui;padding:50px;max-width:520px;margin:auto;background:#faf8fc;color:#302141}a{color:#67468c}</style><h1>Không thể đăng nhập</h1><p>'+text+'</p><a href="/">Quay về BoxGrid</a></html>',{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}
const redirect=(url,cookies=[])=>{const headers=new Headers({Location:url,'Cache-Control':'no-store'});for(const c of cookies)headers.append('Set-Cookie',c);return new Response(null,{status:303,headers})};

export function createApplication(cfg,env,{fetchFn=fetch}={}){
  const db=env.DB;
  const run=async(sql,...args)=>db.prepare(sql).bind(...args).run();
  const first=async(sql,...args)=>db.prepare(sql).bind(...args).first();
  const sessionName='__Host-boxgrid-session';
  const stateName='__Host-boxgrid-state';
  const cookie=(key,value,seconds)=>key+'='+value+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+seconds+'; Secure';
  const getSession=async req=>{
    const key=cookieMap(req)[sessionName];
    if(!key||!/^[A-Za-z0-9_-]{43}$/.test(key))return null;
    return await first('SELECT google_sub,email FROM auth_session WHERE token_hash=? AND expires_at>?',await sha(key),now())||null;
  };
  const trustedRequest=(req, session)=>{
    const headers=new Headers(req.headers);
    // Strip all external identity claims, including alternate spellings.
    for(const key of [...headers.keys()])if(key.toLowerCase().startsWith('oai-authenticated-user-'))headers.delete(key);
    if(session){headers.set('oai-authenticated-user-id','google:'+session.google_sub);headers.set('oai-authenticated-user-email',session.email)}
    return new Request(req,{headers});
  };
  // Only the login shell is public. Private CAD and price catalog files are
  // served online after membership is verified. PWA cache is device-local.
  const shellPublic=new Set(['/index.html','/account.js','/pwa.js','/manifest.webmanifest','/sw.js']);
  const publicAsset=p=>shellPublic.has(p)||p.endsWith('.css')||(p.startsWith('/assets/')&&!p.endsWith('.txt'));
  async function loginStart(){
    await run('DELETE FROM auth_flow WHERE expires_at<=?',now());
    await run('DELETE FROM auth_session WHERE expires_at<=?',now());
    const state=token(),verifier=token(),nonce=token();
    await run('INSERT INTO auth_flow (state_hash,verifier,nonce,expires_at) VALUES (?,?,?,?)',await sha(state),verifier,nonce,now()+10*60000);
    const url=new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.search=new URLSearchParams({client_id:cfg.clientId,redirect_uri:cfg.origin+'/auth/google/callback',response_type:'code',scope:'openid email profile',state,nonce,code_challenge:await base64sha(verifier),code_challenge_method:'S256',prompt:'select_account'}).toString();
    return redirect(url.toString(),[cookie(stateName,state,600)]);
  }
  // Validate the OIDC ID token's signature and claims, then match its subject
  // against the Google UserInfo response. Keys are fetched from Google's fixed
  // HTTPS JWKS endpoint; neither key URLs nor algorithms come from the token.
  async function verifyIdToken(jwt,nonce){
    if(typeof jwt!=='string'||jwt.length>16000)throw Error('id_token_required');
    const parts=jwt.split('.');if(parts.length!==3||parts.some(x=>!/^[A-Za-z0-9_-]+$/.test(x)))throw Error('invalid_token');
    const [header,claims]=parts.slice(0,2).map(x=>JSON.parse(decoder.decode(decode64(x))));
    if(header.alg!=='RS256'||typeof header.kid!=='string')throw Error('invalid_algorithm');
    const keysResp=await fetchFn('https://www.googleapis.com/oauth2/v3/certs',{signal:AbortSignal.timeout(15000),redirect:'error'});
    if(!keysResp.ok)throw Error('key_fetch_failed');
    const jwks=await keysResp.json();
    const key=jwks.keys?.find(k=>k.kid===header.kid&&k.kty==='RSA'&&(!k.alg||k.alg==='RS256')&&(!k.use||k.use==='sig'));
    if(!key)throw Error('invalid_signature');
    const pub=await crypto.subtle.importKey('jwk',key,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',pub,decode64(parts[2]),encoder.encode(parts[0]+'.'+parts[1])))throw Error('invalid_signature');
    const time=Math.floor(now()/1000),aud=Array.isArray(claims.aud)?claims.aud:[claims.aud];
    if(!['https://accounts.google.com','accounts.google.com'].includes(claims.iss)||!aud.includes(cfg.clientId)||(aud.length>1&&claims.azp!==cfg.clientId)||(claims.azp&&claims.azp!==cfg.clientId)||typeof claims.exp!=='number'||claims.exp<=time||typeof claims.iat!=='number'||claims.iat>time+60||(claims.nbf!=null&&claims.nbf>time+60)||!same(claims.nonce,nonce)||typeof claims.sub!=='string'||!claims.sub)throw Error('invalid_claims');
    return claims;
  }
  async function callback(req,url){
    const state=url.searchParams.get('state'), code=url.searchParams.get('code');
    if(!state||!/^[A-Za-z0-9_-]{43}$/.test(state)||!same(cookieMap(req)[stateName],state))return pageError('Phiên xác minh không hợp lệ. Hãy thử đăng nhập lại.');
    // Delete atomically, even when the code is rejected: state is one-time.
    const flow=await first('DELETE FROM auth_flow WHERE state_hash=? RETURNING verifier,nonce,expires_at',await sha(state));
    if(!flow||flow.expires_at<=now()||!code||code.length>4096)return pageError('Phiên xác minh đã hết hạn hoặc bị hủy.');
    try{
      const r=await fetchFn('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:cfg.clientId,client_secret:cfg.clientSecret,redirect_uri:cfg.origin+'/auth/google/callback',code,code_verifier:flow.verifier,grant_type:'authorization_code'}),signal:AbortSignal.timeout(15000),redirect:'error'});
      if(!r.ok)throw Error('oauth_exchange_failed');
      const credentials=await r.json();const verifiedClaims=await verifyIdToken(credentials.id_token,flow.nonce);if(typeof credentials.access_token!=='string'||!credentials.access_token)throw Error('no_access_token');
      // Fetch OIDC UserInfo directly over HTTPS using the access token obtained
      // by a server-to-server code exchange. Never accept an email posted by a client.
      const u=await fetchFn('https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:'Bearer '+credentials.access_token},signal:AbortSignal.timeout(15000),redirect:'error'});
      if(!u.ok)throw Error('userinfo_failed');
      const profile=await u.json(),email=typeof profile.email==='string'?profile.email.trim().toLowerCase():'';
      if(profile.email_verified!==true||verifiedClaims.email_verified!==true||typeof verifiedClaims.email!=='string'||verifiedClaims.email.toLowerCase()!==email||!emailFormat(email)||profile.sub!==verifiedClaims.sub||profile.sub.length>255)throw Error('verified_email_required');
      // For non-Gmail / non-Workspace Google accounts Google may not be the
      // authoritative mailbox provider. Do not treat those emails as proof of
      // mailbox ownership in this invitation-only application.
      if(!email.endsWith('@gmail.com')&&!email.endsWith('@googlemail.com')&&!(typeof profile.hd==='string'&&profile.hd.toLowerCase()===email.split('@').at(-1)))return pageError('Cần email Gmail hoặc tài khoản Google Workspace được quản lý theo tên miền để xác minh quyền sở hữu email.',403);
      const old=cookieMap(req)[sessionName];if(old&&/^[A-Za-z0-9_-]{43}$/.test(old))await run('DELETE FROM auth_session WHERE token_hash=?',await sha(old));
      const session=token(),seconds=86400;
      await run('INSERT INTO auth_session VALUES (?,?,?,?)',await sha(session),profile.sub,email,now()+seconds*1000);
      return redirect(cfg.origin+'/',[cookie(stateName,'',0),cookie(sessionName,session,seconds)]);
    }catch{
      // Do not expose Google responses, authorization codes, tokens or secrets.
      return pageError('Google chưa xác minh được email. Kiểm tra cấu hình đăng nhập và thử lại.',401);
    }
  }
  async function handle(req){
    const url=new URL(req.url);
    if(url.origin!==cfg.origin)return json({error:'invalid_origin'},400);
    let response;
    try{
      if(url.pathname==='/auth/google/start'&&req.method==='GET')response=await loginStart();
      else if(url.pathname==='/auth/google/callback'&&req.method==='GET')response=await callback(req,url);
      else if(url.pathname==='/auth/logout'&&req.method==='GET'){
        if(req.headers.get('sec-fetch-site')==='cross-site')response=json({error:'origin'},403);
        else{const key=cookieMap(req)[sessionName];if(key)await run('DELETE FROM auth_session WHERE token_hash=?',await sha(key));response=redirect(cfg.origin+'/',[cookie(sessionName,'',0),cookie(stateName,'',0)])}
      }
      else if(url.pathname.startsWith('/api/')){
        const session=await getSession(req);
        let revokeEmail='';
        if(req.method==='POST'){
          const reader=req.body?.getReader();let size=0;const parts=[];
          if(reader)for(;;){const chunk=await reader.read();if(chunk.done)break;size+=chunk.value.byteLength;if(size>8192){await reader.cancel();return json({error:'too_large'},413)}parts.push(chunk.value)}
          const bytes=new Uint8Array(size);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.byteLength}
          const raw=decoder.decode(bytes);
          if(url.pathname==='/api/members')try{const v=JSON.parse(raw);if(v?.action==='revoke'&&typeof v.email==='string')revokeEmail=v.email.trim().toLowerCase()}catch{}
          req=new Request(req.url,{method:req.method,headers:req.headers,body:raw});
        }
        response=await api(trustedRequest(req,session),env,url);
        if(revokeEmail&&response.ok)await run('DELETE FROM auth_session WHERE email=?',revokeEmail);
      }
      else{
        const p=url.pathname==='/'?'/index.html':url.pathname;
        if(!['GET','HEAD'].includes(req.method))response=new Response('Method not allowed',{status:405});
        else{
          const verified=publicAsset(p)||!(await identity(trustedRequest(req,await getSession(req)),env)).error;
          if(!verified)response=json({error:'signin_required'},401);
          else{
            const assetUrl=new URL(url.origin);assetUrl.pathname=p;
            const f=await env.ASSETS.fetch(new Request(assetUrl,{method:req.method}));
            response=new Response(f.body,{status:f.status,headers:f.headers});
            response.headers.set('Cache-Control','private, no-cache');
            response.headers.set('Vary','Cookie');
            if(p==='/sw.js')response.headers.set('Service-Worker-Allowed','/');
          }
        }
      }
    }catch{
      response=json({error:'service_unavailable'},503);
      console.error('BoxGrid: request failed; check server/database configuration without logging credentials.');
    }
    response.headers.set('X-Content-Type-Options','nosniff');
    response.headers.set('X-Frame-Options','DENY');
    response.headers.set('Referrer-Policy','no-referrer');
    response.headers.set('Strict-Transport-Security','max-age=31536000');
    return response;
  }
  return {handle};
}


export default {async fetch(req,env){
  try{
    const cfg=configFromEnv(env);
    return await createApplication(cfg,env).handle(req);
  }catch{
    return new Response('BoxGrid: Chưa cấu hình máy chủ. Hoàn thành APP_ORIGIN, BOXGRID_OWNER_EMAIL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET và D1 theo hướng dẫn.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
  }
}};
