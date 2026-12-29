// A verified study session can only be used to read teaching material.
// It is intentionally not an Actor, a purchase, or a student workspace session.
const key = 'private_study_readers';
const sessionName = '__Host-math_study';
const lifetime = 7 * 86400;
const encoder = new TextEncoder();
async function sessionKey(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  return 'study-session:' + Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2,'0')).join('');
}
function sessionCookie(req: Request) {
  return req.headers.get('cookie')?.match(/(?:^|;\s*)__Host-math_study=([a-f0-9]{64})(?:;|$)/)?.[1];
}
function setCookie(value: string) {
  return sessionName + '=' + value + '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=' + (value ? lifetime : 0);
}

type Grants = {readers: string[]; generation: string};
export async function grants(db: D1Database): Promise<Grants> {
  const row = await db.prepare('SELECT value FROM app_settings WHERE key=?').bind(key).first<{value:string}>();
  return row ? JSON.parse(row.value) : {readers:[], generation:''};
}

export async function changeGrants(db: D1Database, raw: unknown, generation: unknown) {
  if (typeof raw !== 'string' || raw.length > 1024 || typeof generation !== 'string') return false;
  const readers = [...new Set(raw.toLowerCase().trim().split(/[\s,;]+/).filter(Boolean))];
  if (readers.length > 2 || readers.some(email => !/^[a-z0-9][a-z0-9.\-+_]*@gmail\.com$/.test(email))) return false;
  const value = JSON.stringify({readers, generation: crypto.randomUUID()});
  const result = generation
    ? await db.prepare("UPDATE app_settings SET value=? WHERE key=? AND json_extract(value,'$.generation')=? RETURNING key")
        .bind(value,key,generation).first()
    : await db.prepare('INSERT INTO app_settings(key,value) VALUES(?,?) ON CONFLICT(key) DO NOTHING RETURNING key')
        .bind(key,value).first();
  return Boolean(result);
}

// The email here comes exclusively from the verified Google ID token.
// Rotating the allowlist invalidates all existing study sessions immediately.
export async function startStudy(db: D1Database, email: string) {
  const current = await grants(db);
  if (!current.readers.includes(email.toLowerCase())) return;
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), x => x.toString(16).padStart(2,'0')).join('');
  const now = Date.now();
  await db.batch([
    db.prepare("DELETE FROM app_settings WHERE key GLOB 'study-session:*' AND json_extract(value,'$.expires')<=?").bind(now),
    db.prepare('INSERT INTO app_settings(key,value) VALUES(?,?)')
      .bind(await sessionKey(token),JSON.stringify({generation:current.generation,expires:now+lifetime*1000})),
  ]);
  return setCookie(token);
}

export async function isReader(db: D1Database, req: Request) {
  const token = sessionCookie(req);
  if (!token) return false;
  const result = await db.prepare(`SELECT 1 FROM app_settings s JOIN app_settings a ON a.key=?
    WHERE s.key=? AND json_extract(s.value,'$.expires')>?
    AND json_extract(s.value,'$.generation')=json_extract(a.value,'$.generation')`)
    .bind(key,await sessionKey(token),Date.now()).first();
  return Boolean(result);
}
export async function endStudy(db: D1Database, req: Request, headers: Headers) {
  const token = sessionCookie(req);
  if (!token) return;
  await db.prepare('DELETE FROM app_settings WHERE key=?').bind(await sessionKey(token)).run();
  headers.append('Set-Cookie',setCookie(''));
}
