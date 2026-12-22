import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
const COOKIE='eg_owner_session', TTL=7*24*60*60;
function cfg(){const url=process.env.SUPABASE_URL||process.env.VITE_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY,secret=process.env.OWNER_SESSION_SECRET;if(!url||!key||!secret||secret.length<32)throw new Error('Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and a 32+ character OWNER_SESSION_SECRET in Vercel.');return{url:url.replace(/\/$/,''),key,secret};}
function hash(p,s){return scryptSync(p,s,64).toString('hex');}
function equal(a,b){const x=Buffer.from(a||'','hex'),y=Buffer.from(b||'','hex');return x.length===y.length&&timingSafeEqual(x,y);}
async function db(method,body){const c=cfg(),r=await fetch(c.url+'/rest/v1/owner_panel_settings?id=eq.true',{method,headers:{apikey:c.key,Authorization:'Bearer '+c.key,'Content-Type':'application/json',Prefer:method==='POST'?'resolution=ignore-duplicates,return=representation':'return=representation'},...(body?{body:JSON.stringify(body)}:{})});if(!r.ok)throw new Error('Owner settings database error ('+r.status+').');return r.status===204?[]:r.json();}
async function settings(){let rows=await db('GET');if(rows.length)return rows[0];const initial=process.env.OWNER_PANEL_INITIAL_PASSWORD;if(!initial||initial.length<12)throw new Error('Set OWNER_PANEL_INITIAL_PASSWORD to at least 12 characters.');const salt=randomBytes(16).toString('hex'),password_hash=hash(initial,salt);rows=await db('POST',{id:true,salt,password_hash});if(rows.length)return rows[0];rows=await db('GET');if(!rows.length)throw new Error('Could not initialise owner password.');return rows[0];}
function cookie(res,value,maxAge){res.setHeader('Set-Cookie',COOKIE+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+maxAge);}
export function clear(res){cookie(res,'',0);}
export function session(res){const c=cfg(),payload=Buffer.from(JSON.stringify({exp:Math.floor(Date.now()/1000)+TTL})).toString('base64url'),sig=createHmac('sha256',c.secret).update(payload).digest('base64url');cookie(res,payload+'.'+sig,TTL);}
export function valid(req){const c=cfg(),raw=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);if(!raw)return false;const [p,s]=raw.split('.');if(!p||!s)return false;const expected=createHmac('sha256',c.secret).update(p).digest(),actual=Buffer.from(s,'base64url');if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return false;try{return JSON.parse(Buffer.from(p,'base64url').toString()).exp>Math.floor(Date.now()/1000);}catch{return false;}}
export async function verify(p){const row=await settings();return equal(hash(p,row.salt),row.password_hash);}
export async function update(p){const salt=randomBytes(16).toString('hex');await db('PATCH',{salt,password_hash:hash(p,salt),updated_at:new Date().toISOString()});}

export async function dataRequest(path, method='GET', body) {
 const c=cfg(); const r=await fetch(c.url+'/rest/v1/'+path,{method,headers:{apikey:c.key,Authorization:'Bearer '+c.key,'Content-Type':'application/json',Prefer:'return=representation'},...(body?{body:JSON.stringify(body)}:{})});
 const txt=await r.text(); if(!r.ok) throw new Error('Database request failed ('+r.status+'): '+txt.slice(0,300)); return txt?JSON.parse(txt):[];
}
