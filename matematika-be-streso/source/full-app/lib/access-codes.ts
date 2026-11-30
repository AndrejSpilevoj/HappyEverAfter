import { findOffer, publicLessonUrl, topics } from './lesson-offers';
import { activeLessonPaths, checkoutPaths } from './lesson-publication';

export const codeProducts = {
  lesson: {title:'Visa pamoka', cents:100},
  topic: {title:'Visos vienos temos pamokos', cents:500},
  grade: {title:'Visos klasės pamokos', cents:2000},
};
type Kind = keyof typeof codeProducts;
export type CodeLine = {kind:Kind; title:string; cents:number; quantity:number};
export type CodeNotification = {id:string; recipient:string; subject:string; body:string};
const codeKinds = Object.keys(codeProducts) as Kind[];
const initialized = new WeakMap<D1Database,Promise<unknown>>();
const site = 'https://matematikabestreso.lt';
export const codeReply = (value:unknown,status=200,headers?:HeadersInit) =>
  Response.json(value,{status,headers:{'Cache-Control':'private, no-store',...headers}});
export const codeHash = async (code:string) => Array.from(
  new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code))),
  byte => byte.toString(16).padStart(2,'0')).join('');

export async function ensureAccessCodes(db:D1Database) {
  let ready = initialized.get(db);
  if (!ready) {
    ready = db.prepare(`CREATE TABLE IF NOT EXISTS lesson_access_codes (
      hash TEXT PRIMARY KEY NOT NULL, id TEXT UNIQUE NOT NULL,
      order_id TEXT NOT NULL REFERENCES lesson_orders(id) ON DELETE CASCADE,
      kind TEXT NOT NULL CHECK (kind IN ('lesson', 'topic', 'grade')),
      recipient TEXT NOT NULL, target TEXT, paths TEXT, expires INTEGER
    )`).run().catch(error => { initialized.delete(db); throw error; });
    initialized.set(db,ready);
  }
  await ready;
}

export function parseCodeCart(value:unknown): CodeLine[] | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).some(kind => !Object.hasOwn(codeProducts,kind))) return;
  const cart = value as Partial<Record<Kind,unknown>>;
  const lines: CodeLine[] = [];
  let total = 0;
  for (const kind of codeKinds) {
    const quantity = cart[kind] ?? 0;
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 0 || quantity > 30) return;
    if (quantity) lines.push({kind,quantity,...codeProducts[kind]});
    total += quantity;
  }
  if (total > 0 && total <= 30) return lines;
}

function targets(kind:Kind, active:Set<string>) {
  const paidTopics = topics.filter(topic => topic.lessons.some(lesson => !lesson.free && active.has(lesson.path)));
  if (kind === 'grade') return [...new Set(paidTopics.map(topic => topic.grade))].sort().map(grade => ({id:String(grade),title:grade+' klasė'}));
  if (kind === 'topic') return paidTopics.map(topic => ({id:topic.id,title:topic.grade+' klasė · '+topic.title}));
  return paidTopics.flatMap(topic => topic.lessons.flatMap((lesson,index) =>
    !lesson.free && active.has(lesson.path) ? [{id:topic.id+'-'+(index+1),title:topic.grade+' klasė · '+lesson.title}] : []));
}

export async function sendCodeOrder(
  db:D1Database, order:{id:string;offer_id:string}, session:string, recipient:string,
  deliver:(notification:CodeNotification)=>Promise<boolean>,
) {
  await ensureAccessCodes(db);
  const lines = parseCodeCart(JSON.parse(order.offer_id));
  if (!lines) return codeReply({error:'Invalid code order.'},409);
  const codes = await Promise.all(lines.flatMap(line => Array.from({length:line.quantity},async () => {
    const code = crypto.randomUUID().replace(/-/g,'').toUpperCase();
    return {code,kind:line.kind,id:crypto.randomUUID(),hash:await codeHash(code)};
  })));
  const notification = 'lesson-codes-'+order.id;
  const marker = codes[0].hash;
  const body = 'Jūsų prieigos kodai:\n\n'+codes.map(({kind,code}) => codeProducts[kind].title+' · '+code).join('\n')+
    '\n\nPasirinkite, ką norite atidaryti: '+site+'/pamokos\nKodo galiojimas prasideda jį aktyvavus.';
  await db.batch([
    db.prepare('UPDATE lesson_orders SET session_id=?, code_hash=? WHERE id=? AND session_id IS NULL')
      .bind(session,marker,order.id),
    ...codes.map(code => db.prepare(`INSERT INTO lesson_access_codes(hash,id,order_id,kind,recipient)
      SELECT ?,?,?,?,? FROM lesson_orders WHERE id=? AND session_id=? AND code_hash=?`)
      .bind(code.hash,code.id,order.id,code.kind,recipient,order.id,session,marker)),
    db.prepare(`INSERT INTO notifications (id,recipient,subject,body,status,created)
      SELECT ?,?,?,?,'pending',? FROM lesson_orders WHERE id=? AND session_id=? AND code_hash=?`)
      .bind(notification,recipient,'Matematikos pamokų prieigos kodai',body,new Date().toISOString(),order.id,session,marker),
  ]);
  const saved = await db.prepare(`SELECT n.id,n.recipient,n.subject,n.body,n.status FROM notifications n
    JOIN lesson_orders o ON o.id=? AND o.session_id=? WHERE n.id=?`).bind(order.id,session,notification)
    .first<CodeNotification & {status:string}>();
  if (saved && (saved.status === 'sent' || await deliver(saved))) return codeReply({received:true});
  return codeReply({error:'Order email has not been sent.'},503);
}

type Code = { id:string; kind:Kind; recipient:string; target:string|null; expires:number|null; paths:string|null };
export async function redeemAccessCode(
  db:D1Database, code:string, selected:unknown, live:boolean,
  expiry:(kind:string,stamp:number)=>number, deliver:(notification:CodeNotification)=>Promise<boolean>, lesson?:string,
) {
  await ensureAccessCodes(db);
  const hash = await codeHash(code);
  const row = await db.prepare(`SELECT c.id,c.kind,c.recipient,c.target,c.expires,c.paths FROM lesson_access_codes c
    JOIN lesson_orders o ON o.id=c.order_id WHERE c.hash=? AND substr(o.session_id,1,8)=?`)
    .bind(hash,live?'cs_live_':'cs_test_').first<Code>();
  if (!row) return;
  const now = Date.now();
  if (row.expires !== null && row.expires <= now) return codeReply({error:'Kodo galiojimas baigėsi.'},404);
  if (lesson && row.target && !(JSON.parse(row.paths ?? '[]') as string[]).includes(lesson)) {
    return codeReply({error:'Šis kodas nesuteikia prieigos prie šios pamokos.'},409);
  }
  if (!row.target && typeof selected !== 'string') {
    const active = await activeLessonPaths(db);
    const choices = targets(row.kind,active).filter(choice => {
      if (!lesson) return true;
      const offer = findOffer(row.kind,choice.id);
      return offer && checkoutPaths(offer,active).includes(lesson);
    });
    return codeReply({kind:row.kind,choices});
  }
  const offer = findOffer(row.kind,row.target ?? selected);
  if (!offer) return codeReply({error:'Nepavyko rasti pasirinkimo.'},400);
  if (typeof selected === 'string' && row.target && row.target !== selected) {
    return codeReply({error:'Šis kodas jau susietas su kitu pasirinkimu.'},409);
  }
  let ends = row.expires ?? expiry(row.kind,now);
  if (!row.target) {
    const active = await activeLessonPaths(db);
    const target = targets(row.kind,active).find(item => item.id === offer.id);
    const paths = checkoutPaths(offer,active);
    if (!target || !paths.length || (lesson && !paths.includes(lesson))) return codeReply({error:'Šis pasirinkimas šiuo metu nepasiekiamas.'},409);
    const notification = 'access-activated-'+row.id;
    const date = new Intl.DateTimeFormat('lt-LT',{dateStyle:'long',timeStyle:'short',timeZone:'Europe/Vilnius'}).format(ends);
    await db.batch([
      db.prepare('UPDATE lesson_access_codes SET target=?,paths=?,expires=? WHERE hash=? AND target IS NULL')
        .bind(offer.id,JSON.stringify(paths),ends,hash),
      db.prepare(`INSERT INTO notifications (id,recipient,subject,body,status,created)
        SELECT ?,?,?,?,'pending',? FROM lesson_access_codes WHERE hash=? AND target=?
        ON CONFLICT(id) DO NOTHING`).bind(notification,row.recipient,'Prieigos kodas aktyvuotas',
          target.title+'\n\nAtidaryti: '+site+'/prieiga#kodas='+code+'\nGalioja iki '+date+' (Lietuvos laiku).',
          new Date(now).toISOString(),hash,offer.id),
    ]);
    const saved = await db.prepare('SELECT target,expires FROM lesson_access_codes WHERE hash=?')
      .bind(hash).first<{target:string;expires:number}>();
    if (saved?.target !== offer.id) return codeReply({error:'Šis kodas jau susietas su kitu pasirinkimu.'},409);
    ends = saved.expires;
  }
  const notification = await db.prepare("SELECT id,recipient,subject,body FROM notifications WHERE id=? AND status IN ('pending','failed')")
    .bind('access-activated-'+row.id).first<CodeNotification>();
  if (notification) await deliver(notification);
  const remaining = Math.max(0,Math.floor((ends-now)/1000));
  return codeReply({destination:publicLessonUrl(lesson ?? offer.destination)},200,{
    'Set-Cookie':`math_lesson_${row.id}=${code}; Path=/; Max-Age=${remaining}; Secure; HttpOnly; SameSite=Lax`,
  });
}

export async function purchasedCodePaths(db:D1Database, hashes:string[], live:boolean) {
  await ensureAccessCodes(db);
  const {results} = await db.prepare(`SELECT c.paths FROM lesson_access_codes c JOIN lesson_orders o ON o.id=c.order_id
    WHERE c.expires>? AND substr(o.session_id,1,8)=? AND c.hash IN (${hashes.map(()=>'?').join(',')})`)
    .bind(Date.now(),live?'cs_live_':'cs_test_',...hashes).all<{paths:string}>();
  return results.flatMap(({paths}) => JSON.parse(paths) as string[]);
}
