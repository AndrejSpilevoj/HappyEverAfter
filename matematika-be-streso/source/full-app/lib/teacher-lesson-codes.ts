import { codeHash, codeReply } from './access-codes';
import { publicLessonUrl } from './lesson-offers';
import { activeLessonPaths } from './lesson-publication';

const duration = 72 * 60 * 60 * 1000;
const fiveDays = 5 * 24 * 60 * 60 * 1000;
const cookieName = 'math_teacher_lesson_access';
const initialized = new WeakSet<D1Database>();

async function ensure(db: D1Database) {
  if (initialized.has(db)) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS teacher_lesson_codes (
    id TEXT PRIMARY KEY NOT NULL,
    code TEXT UNIQUE NOT NULL,
    hash TEXT UNIQUE NOT NULL,
    issued INTEGER NOT NULL,
    expires INTEGER,
    grant_hash TEXT UNIQUE
  )`).run();
  initialized.add(db);
}

export async function issueTeacherLessonCode(db: D1Database, id = crypto.randomUUID() as string, fixedExpiry = false) {
  await ensure(db);
  const code = crypto.randomUUID().replaceAll('-', '').toUpperCase();
  const issued = Date.now();
  await db.prepare(`INSERT INTO teacher_lesson_codes(id,code,hash,issued,expires)
    VALUES(?,?,?,?,?) ON CONFLICT(id) DO NOTHING`).bind(id,code,await codeHash(code),issued,fixedExpiry ? issued + fiveDays : null).run();
}

export async function teacherLessonCodes(db: D1Database) {
  await ensure(db);
  const {results} = await db.prepare(`SELECT code,issued,expires,grant_hash IS NOT NULL AS activated FROM teacher_lesson_codes
    ORDER BY issued DESC, id LIMIT 100`).all<{code:string;issued:number;expires:number|null;activated:number}>();
  return results;
}

function readGrant(req: Request) {
  return req.headers.get('Cookie')?.match(/(?:^|;\s*)math_teacher_lesson_access=([A-F0-9]{32})(?=;|$)/)?.[1];
}

export async function redeemTeacherLessonCode(req: Request, db: D1Database, code: string, lesson?: string) {
  await ensure(db);
  const hash = await codeHash(code);
  const row = await db.prepare('SELECT expires,grant_hash FROM teacher_lesson_codes WHERE hash=?')
    .bind(hash).first<{expires:number|null;grant_hash:string|null}>();
  if (!row) return;
  const now = Date.now();
  const active = await activeLessonPaths(db);
  if (lesson && !active.has(lesson)) return codeReply({error:'Pamoka šiuo metu nepasiekiama.'},404);

  let grant = readGrant(req);
  if (row.expires !== null && row.expires <= now) return codeReply({error:'Kodo galiojimas baigėsi.'},404);
  let ends = row.expires ?? (now + duration);
  // Fixed-expiry codes have a deadline even before the first browser claims them.
  if (row.grant_hash !== null) {
    if (!grant || await codeHash(grant) !== row.grant_hash) {
      return codeReply({error:'Šis kodas jau aktyvuotas kitoje naršyklėje.'},409);
    }
  } else {
    grant = crypto.randomUUID().replaceAll('-', '').toUpperCase();
    const claimed = await db.prepare(`UPDATE teacher_lesson_codes SET expires=COALESCE(expires,?),grant_hash=?
      WHERE hash=? AND grant_hash IS NULL AND (expires IS NULL OR expires>?) RETURNING expires`)
      .bind(ends,await codeHash(grant),hash,now).first<{expires:number}>();
    if (!claimed) return codeReply({error:'Šis kodas jau aktyvuotas arba nebegalioja.'},409);
    ends = claimed.expires;
  }
  const remaining = Math.floor((ends-now)/1000);
  return codeReply({destination:publicLessonUrl(lesson ?? '/pamokos')},200,{
    'Set-Cookie':`${cookieName}=${grant}; Path=/; Max-Age=${remaining}; Secure; HttpOnly; SameSite=Lax`,
  });
}

export async function teacherCodePaths(req: Request, db: D1Database) {
  const grant = readGrant(req);
  if (!grant) return [];
  await ensure(db);
  const valid = await db.prepare('SELECT 1 FROM teacher_lesson_codes WHERE grant_hash=? AND expires>?')
    .bind(await codeHash(grant),Date.now()).first();
  return valid ? [...await activeLessonPaths(db)] : [];
}
