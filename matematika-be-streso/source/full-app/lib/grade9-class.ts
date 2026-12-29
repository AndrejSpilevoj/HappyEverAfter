// The class pass has a separate cookie and storage namespace. It is never a
// general study reader, a purchase, a teacher or a pupil workspace identity.
const grantKey='grade9:class';
const week=7*24*3600*1000;
const cookieName='__Host-math_class9';
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const encoder=new TextEncoder();
const hex=(bytes:Uint8Array)=>Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
const digest=async(value:string)=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(value))));
const token=(req:Request)=>req.headers.get('cookie')?.match(/(?:^|;\s*)__Host-math_class9=([a-f0-9]{64})(?:;|$)/)?.[1];
const cookie=(value:string,seconds:number)=>cookieName+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+seconds;
type Grant={id:string;expires:number;hash:string};
export async function activeClass(db:D1Database) {
  const row=await db.prepare("SELECT value FROM app_settings WHERE key=? AND json_extract(value,'$.expires')>?")
    .bind(grantKey,Date.now()).first<{value:string}>();
  if(row)return JSON.parse(row.value) as Grant;
}

// A concurrent click cannot invalidate another teacher tab's newly issued code.
export async function issueClass(db:D1Database) {
  const code=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>alphabet[b%32]).join('');
  const now=Date.now();
  const pass:Grant={id:crypto.randomUUID(),expires:now+week,hash:await digest('grade9:'+code)};
  const issued=await db.prepare(`INSERT INTO app_settings(key,value) VALUES(?,?)
    ON CONFLICT(key) DO UPDATE SET value=excluded.value
    WHERE json_extract(app_settings.value,'$.expires')<=? RETURNING key`)
    .bind(grantKey,JSON.stringify(pass),now).first();
  if(!issued)return;
  await db.prepare("DELETE FROM app_settings WHERE key GLOB 'grade9-device:*' AND json_extract(value,'$.expires')<=?").bind(now).run();
  return {id:pass.id,expires:pass.expires,code:code.match(/.{4}/g)!.join('-')};
}
export async function revokeClass(db:D1Database,id:string) {
  return db.prepare("DELETE FROM app_settings WHERE key=? AND json_extract(value,'$.id')=? RETURNING key")
    .bind(grantKey,id).first();
}
export async function joinClass(db:D1Database,req:Request,raw:unknown) {
  const code=typeof raw==='string' && raw.length<=64 ? raw.toUpperCase().replace(/[\s-]/g,'') : '';
  const pass=await activeClass(db);
  const now=Date.now();
  if(!pass || !/^[A-HJ-NP-Z2-9]{12}$/.test(code) || await digest('grade9:'+code)!==pass.hash) {
    // Limit bad attempts only. Even a full classroom behind one shared IP
    // can enter the right code simultaneously without consuming a quota.
    const ip=await digest('grade9-ip:'+(req.headers.get('cf-connecting-ip')||'local'));
    const attempts=await db.prepare(`INSERT INTO auth_attempts(key,count,reset) VALUES(?,1,?)
      ON CONFLICT(key) DO UPDATE SET count=CASE WHEN reset<=? THEN 1 ELSE count+1 END,
      reset=CASE WHEN reset<=? THEN excluded.reset ELSE reset END RETURNING count`)
      .bind(ip,now+60000,now,now).first<{count:number}>();
    return {status:(attempts?.count??0)>30?429:403};
  }
  const value=hex(crypto.getRandomValues(new Uint8Array(32)));
  const remaining=Math.floor((pass.expires-Date.now())/1000);
  if(remaining<=0)return {status:403};
  // Every device gets its own random session. No activation counter and
  // no extension of the common expiry when someone signs in later.
  const stored=await db.prepare(`INSERT INTO app_settings(key,value)
    SELECT ?,? FROM app_settings WHERE key=? AND json_extract(value,'$.id')=?
    AND json_extract(value,'$.expires')>? RETURNING key`)
    .bind('grade9-device:'+await digest(value),JSON.stringify({id:pass.id,expires:pass.expires}),
          grantKey,pass.id,Date.now()).first();
  if(!stored)return {status:403};
  return {status:200,session:cookie(value,remaining)};
}
export async function classExpiry(db:D1Database,req:Request) {
  const value=token(req);
  if(!value)return;
  const row=await db.prepare(`SELECT json_extract(g.value,'$.expires') AS expires FROM app_settings s
    JOIN app_settings g ON g.key=? WHERE s.key=?
    AND json_extract(s.value,'$.id')=json_extract(g.value,'$.id')
    AND json_extract(s.value,'$.expires')>? AND json_extract(g.value,'$.expires')>?`)
    .bind(grantKey,'grade9-device:'+await digest(value),Date.now(),Date.now()).first<{expires:number}>();
  return row?.expires;
}
export async function leaveClass(db:D1Database,req:Request) {
  const value=token(req);
  if(value)await db.prepare('DELETE FROM app_settings WHERE key=?').bind('grade9-device:'+await digest(value)).run();
  return cookie('',0);
}
