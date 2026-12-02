import { codeHash, codeReply } from './access-codes';
import { publicLessonUrl } from './lesson-offers';
import { activeLessonPaths } from './lesson-publication';

const duration = 72 * 60 * 60 * 1000;
const cookieName = 'math_teacher_lesson_access';
const initialized = new WeakMap<D1Database, Promise<unknown>>();

function ensure(db: D1Database) {
  let ready = initialized.get(db);
  if (!ready) {
    ready = db.prepare(`CREATE TABLE IF NOT EXISTS teacher_lesson_codes (
      id TEXT PRIMARY KEY NOT NULL,
      code TEXT UNIQUE NOT NULL,
      hash TEXT UNIQUE NOT NULL,
      issued INTEGER NOT NULL,
      expires INTEGER,
      grant_hash TEXT UNIQUE
    )`).run().catch(error => {
      initialized.delete(db);
      throw error;
    });
    initialized.set(db, ready);
  }
  return ready;
}

export async function issueTeacherLessonCode(db: D1Database, id = crypto.randomUUID() as string) {
  await ensure(db);
  const code = crypto.randomUUID().replaceAll('-', '').toUpperCase();
  await db.prepare(`INSERT INTO teacher_lesson_codes(id,code,hash,issued)
    VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING`).bind(id,code,await codeHash(code),Date.now()).run();
}

export async function teacherLessonCodes(db: D1Database) {
  await ensure(db);
  const {results} = await db.prepare(`SELECT code,issued,expires FROM teacher_lesson_codes
    ORDER BY issued DESC, id LIMIT 100`).all<{code:string;issued:number;expires:number|null}>();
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
  let ends = row.expires;
  if (ends !== null) {
    if (ends <= now) return codeReply({error:'Kodo galiojimas baigėsi.'},404);
    if (!grant || await codeHash(grant) !== row.grant_hash) {
      return codeReply({error:'Šis kodas jau aktyvuotas kitoje naršyklėje.'},409);
    }
  } else {
    grant = crypto.randomUUID().replaceAll('-', '').toUpperCase();
    ends = now + duration;
    const claimed = await db.prepare(`UPDATE teacher_lesson_codes SET expires=?,grant_hash=?
      WHERE hash=? AND expires IS NULL RETURNING expires`).bind(ends,await codeHash(grant),hash).first();
    if (!claimed) return codeReply({error:'Šis kodas jau aktyvuotas.'},409);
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
