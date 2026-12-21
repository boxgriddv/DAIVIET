// Hosted authentication and membership. Trust identity only from the authenticated Cloudflare adapter.
const roles=new Set(['manager','designer','production']);
const mail=v=>typeof v==='string'?v.trim().toLowerCase():'';
const validEmail=v=>v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function identity(req,env){
 const id=req.headers.get('oai-authenticated-user-id'),email=mail(req.headers.get('oai-authenticated-user-email'));
 if(!id||!validEmail(email))return {error:'signin',status:401};
 const owner=mail(env.BOXGRID_OWNER_EMAIL);
 if(!owner)return {error:'configuration',status:503};
 if(email===owner)return {id,email,role:'admin',name:'Thành Đại'};
 let row=await env.DB.prepare('SELECT email, display_name, role, enabled, user_id FROM boxgrid_members WHERE email = ?').bind(email).first();
 if(!row||!row.enabled||!roles.has(row.role)||(row.user_id&&row.user_id!==id))return {error:'not_registered',status:403,email};
 if(!row.user_id){
  const now=new Date().toISOString();
  await env.DB.prepare('UPDATE boxgrid_members SET user_id = ?, joined_at = ?, updated_at = ? WHERE email = ? AND enabled = 1 AND user_id IS NULL').bind(id,now,now,email).run();
  row=await env.DB.prepare('SELECT email, display_name, role, enabled, user_id FROM boxgrid_members WHERE email = ?').bind(email).first();
  if(!row?.enabled||row.user_id!==id||!roles.has(row.role))return {error:'not_registered',status:403,email};
 }
 return {id,email,role:row.role,name:row.display_name||email};
}
async function api(req,env,url){
 const user=await identity(req,env);
 if(user.error)return json({error:user.error,...(user.email?{email:user.email}:{})},user.status);
 if(url.pathname==='/api/account'&&req.method==='GET')return json({account:user});
 if(url.pathname!=='/api/members')return json({error:'not_found'},404);
 if(user.role!=='admin')return json({error:'forbidden'},403);
 if(req.method==='GET'){
  const {results}=await env.DB.prepare('SELECT email, display_name, role, enabled, created_at, updated_at, joined_at FROM boxgrid_members ORDER BY enabled DESC, created_at DESC LIMIT 1000').all();
  return json({members:results});
 }
 if(req.method!=='POST')return json({error:'method'},405);
 // No cross-origin writes, even for an authenticated visitor.
 if(req.headers.get('origin')!==url.origin||!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'origin'},403);
 const raw=await req.text();if(raw.length>4096)return json({error:'too_large'},413);
 let body;try{body=JSON.parse(raw)}catch{return json({error:'invalid'},400)}
 const email=mail(body?.email);
 if(!validEmail(email)||email===mail(env.BOXGRID_OWNER_EMAIL))return json({error:'invalid_email'},400);
 const now=new Date().toISOString();
 if(body.action==='save'){
  const name=typeof body.name==='string'?body.name.trim().slice(0,100):'';
  if(!roles.has(body.role))return json({error:'invalid_role'},400);
  const prior=await env.DB.prepare('SELECT email FROM boxgrid_members WHERE email = ?').bind(email).first();
  if(!prior){const n=await env.DB.prepare('SELECT COUNT(*) AS total FROM boxgrid_members').first();if(n.total>=1000)return json({error:'limit'},409)}
  await env.DB.prepare('INSERT INTO boxgrid_members (email, display_name, role, enabled, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?) ON CONFLICT(email) DO UPDATE SET display_name=excluded.display_name, role=excluded.role, enabled=1, updated_at=excluded.updated_at').bind(email,name,body.role,now,now).run();
 }else if(body.action==='revoke'){
  await env.DB.prepare('UPDATE boxgrid_members SET enabled = 0, updated_at = ? WHERE email = ?').bind(now,email).run();
 }else return json({error:'invalid_action'},400);
 return json({ok:true});
}
export {identity,api};
