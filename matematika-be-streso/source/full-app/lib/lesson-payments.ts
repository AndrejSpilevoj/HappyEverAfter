import { redeemTeacherLessonCode, teacherCodePaths } from './teacher-lesson-codes';
import { parseCodeCart, sendCodeOrder, redeemAccessCode, purchasedCodePaths, codeHash } from './access-codes';
import { env as runtimeEnv } from 'cloudflare:workers';
import { findOffer, grade8PartTwoPaths, publicLessonUrl, topics } from './lesson-offers';
import { activeLessonPaths, checkoutPaths, ensureLessonPublication, lessonByPath } from './lesson-publication';
import { createLessonCheckout, verifyLessonWebhook } from './lesson-stripe';

type PaymentEnv = {
  STRIPE_LIVE_SECRET_KEY?: string;
  STRIPE_LIVE_WEBHOOK_SECRET?: string;
  STRIPE_TEST_SECRET_KEY?: string;
  STRIPE_TEST_WEBHOOK_SECRET?: string;
};
type Notification = { id: string; recipient: string; subject: string; body: string };
type Order = {
  id: string; kind: string; offer_id: string; cents: number;
  session_id: string | null; student_email: string | null;
};
type Session = {
  id?: string; livemode?: boolean; client_reference_id?: string; mode?: string;
  payment_status?: string; currency?: string; amount_total?: number;
  customer_details?: { email?: string };
};

const origin = 'https://matematikabestreso.lt';
const hour = 3_600_000;

// Temporary review access. Keep only the hash in source and enforce expiry on every request.
const previewCodeHash = '069ed922bafde8136ac4e2c07d0abce8e947a600dce337b1eec39fb6f6ec9498';
const previewExpiresAt = 1798754400000; // 2027-01-01 00:00 Europe/Vilnius
const previewCookie = 'math_lesson_preview';
async function validPreviewCode(code: string) {
  return Date.now() < previewExpiresAt && /^[A-F0-9]{32}$/.test(code) &&
    await codeHash(code) === previewCodeHash;
}
const reply = (data: unknown, status = 200) => Response.json(data, {
  status, headers: { 'Cache-Control': 'no-store' },
});

// An additive table lets the Worker use the existing production orders without a schema cutover.
const initializedRecipientTables = new WeakSet<D1Database>();
async function ensureStudentRecipients(db: D1Database) {
  if (initializedRecipientTables.has(db)) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS lesson_order_student_recipients (
    order_id TEXT PRIMARY KEY REFERENCES lesson_orders(id) ON DELETE CASCADE,
    email TEXT NOT NULL
  )`).run();
  initializedRecipientTables.add(db);
}

function validStudentEmail(email: string) {
  if (email.length > 254) return false;
  const [local, domain, extra] = email.split('@');
  return extra === undefined && Boolean(domain) && local.length <= 64 &&
    /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/i.test(local) &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(domain);
}

function expiry(kind: string, stamp: number) {
  if (kind === 'lesson' || kind === 'lessons') return stamp + 72 * hour;
  if (kind === 'topic') return stamp + 168 * hour;
  const date = new Date(stamp);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + 3);
  const endOfMonth = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0));
  date.setUTCDate(Math.min(day, endOfMonth.getUTCDate()));
  return date.getTime();
}

export async function lessonCheckout(req: Request, db: D1Database, env: PaymentEnv, live = false) {
  const key = live ? env.STRIPE_LIVE_SECRET_KEY : env.STRIPE_TEST_SECRET_KEY;
  if (!key || !(live ? env.STRIPE_LIVE_WEBHOOK_SECRET : env.STRIPE_TEST_WEBHOOK_SECRET)) return reply({ error: 'Bandomasis mokėjimas dar ruošiamas.' }, 503);
  const body = await req.json().catch(() => null) as { kind?: unknown; id?: unknown; studentEmail?: unknown; quantities?: unknown } | null;
  if (body?.kind === 'codes') {
    const lines = parseCodeCart(body.quantities);
    if (!lines) return reply({ error: 'Pasirinkite galiojantį kodų kiekį.' },400);
    const active = await activeLessonPaths(db);
    if (!topics.some(topic=>topic.lessons.some(lesson=>!lesson.free && active.has(lesson.path)))) {
      return reply({error:'Šiuo metu prieigos kodų įsigyti negalima.'},409);
    }
    const order = (live ? 'live_' : '') + crypto.randomUUID();
    const cents = lines.reduce((total,line) => total+line.quantity*line.cents,0);
    await db.prepare("INSERT INTO lesson_orders (id,kind,offer_id,cents) VALUES (?,'codes',?,?)")
      .bind(order,JSON.stringify(body.quantities),cents).run();
    return reply({url:await createLessonCheckout(key,{kind:'codes',lines},origin,order,live)});
  }
  const offer = findOffer(body?.kind, body?.id);
  if (!offer) return reply({ error: 'Pasirinkite galiojantį pasiūlymą.' }, 400);
  const input = body?.studentEmail;
  const studentEmail = typeof input === 'string' ? input.trim() : '';
  if ((input !== undefined && typeof input !== 'string') || (studentEmail && !validStudentEmail(studentEmail))) {
    return reply({ error: 'Patikrinkite mokinio el. pašto adresą.' }, 400);
  }
  const paths = checkoutPaths(offer, await activeLessonPaths(db));
  if (!paths.length) return reply({ error: 'Šis pasiūlymas šiuo metu nepasiekiamas.' }, 409);
  const order = (live ? 'live_' : '') + crypto.randomUUID();
  const insertOrder = db.prepare('INSERT INTO lesson_orders (id, kind, offer_id, cents) VALUES (?, ?, ?, ?)')
    .bind(order, offer.kind, offer.id, offer.cents);
  const statements = [
    insertOrder,
    db.prepare('INSERT INTO lesson_order_publication (order_id, paths) VALUES (?, ?)')
      .bind(order, JSON.stringify(paths)),
  ];
  if (studentEmail) {
    await ensureStudentRecipients(db);
    statements.push(db.prepare('INSERT INTO lesson_order_student_recipients (order_id, email) VALUES (?, ?)')
      .bind(order, studentEmail));
  }
  await db.batch(statements);
  const url = await createLessonCheckout(key, offer, origin, order, live);
  return reply({ url });
}

export async function lessonWebhook(
  req: Request, db: D1Database, env: PaymentEnv,
  deliver: (notification: Notification) => Promise<boolean>,
  live = false,
) {
  const secret = live ? env.STRIPE_LIVE_WEBHOOK_SECRET : env.STRIPE_TEST_WEBHOOK_SECRET;
  if (!secret) return reply({ error: 'Webhook is not configured.' }, 503);
  const raw = await req.text();
  if (!await verifyLessonWebhook(raw, req.headers.get('Stripe-Signature') || '', secret)) {
    return reply({ error: 'Invalid Stripe signature.' }, 400);
  }
  const event = JSON.parse(raw) as { livemode?: boolean; type?: string; data?: { object?: Session } };
  const session = event.data?.object;
  if (event.livemode !== live || session?.livemode !== live ||
      !['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type || '') ||
      session.mode !== 'payment' || session.payment_status !== 'paid' ||
      session.currency !== 'eur' || !session.id?.startsWith(live ? 'cs_live_' : 'cs_test_') ||
      (!session.client_reference_id || session.client_reference_id.startsWith('live_') !== live)) return reply({ received: true });

  await ensureStudentRecipients(db);
  const order = await db.prepare(`SELECT o.id, o.kind, o.offer_id, o.cents, o.session_id, r.email AS student_email
    FROM lesson_orders o LEFT JOIN lesson_order_student_recipients r ON r.order_id=o.id WHERE o.id=?`)
    .bind(session.client_reference_id).first<Order>();
  if (!order) return reply({ received: true });
  const offer = findOffer(order.kind, order.offer_id);
  const recipient = session.customer_details?.email;
  if ((!offer && order.kind !== 'codes') || session.amount_total !== order.cents || !recipient || recipient.length > 254 ||
      (order.session_id && order.session_id !== session.id)) {
    return reply({ error: 'Checkout does not match lesson order.' }, 409);
  }
  if (order.kind === 'codes') return sendCodeOrder(db,order,session.id,recipient,deliver);
  if (!offer) return reply({error:'Unknown lesson offer.'},409);
  const confirmedAt = Date.now();
  const expires = expiry(offer.kind, confirmedAt);
  const code = crypto.randomUUID().replace(/-/g, '').toUpperCase();
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code))),
    value => value.toString(16).padStart(2, '0')).join('');
  const link = new URL('/prieiga', origin);
  link.hash = `kodas=${code}`;
  const date = new Intl.DateTimeFormat('lt-LT', {
    timeZone: 'Europe/Vilnius', dateStyle: 'long', timeStyle: 'short',
  }).format(expires);
  const notificationId = `lesson-${order.id}`;
  const recipients = [{ id: notificationId, email: recipient }];
  if (order.student_email && order.student_email.toLowerCase() !== recipient.trim().toLowerCase()) {
    recipients.push({ id: `${notificationId}-student`, email: order.student_email });
  }
  const subject = live ? 'Prieiga prie matematikos pamokų' : 'Bandomoji prieiga prie matematikos pamokų';
  const lessonList = offer.kind === 'lessons' ? '\n' + offer.lessons.map(lesson => '• ' + lesson.lessonTitle).join('\n') : '';
  const body = `${offer.title}${lessonList}\n\nAtidaryti: ${link.href}\nPrieigos kodas: ${code}\nGalioja iki ${date} (Lietuvos laiku).\n\nNuorodą arba kodą galite persiųsti mokiniui.`;
  await db.batch([
    db.prepare('UPDATE lesson_orders SET session_id=?, code_hash=?, expires_at=? WHERE id=? AND session_id IS NULL')
      .bind(session.id, hash, expires, order.id),
    ...recipients.map(({ id, email }) =>
      db.prepare("INSERT INTO notifications (id,recipient,subject,body,status,created) SELECT ?,?,?,?,'pending',? FROM lesson_orders WHERE id=? AND session_id=? AND code_hash=? ON CONFLICT(id) DO NOTHING")
        .bind(id, email, subject, body, new Date(confirmedAt).toISOString(), order.id, session.id, hash)),
  ]);
  const { results: notifications } = await db.prepare(`SELECT n.id,n.recipient,n.subject,n.body,n.status
    FROM notifications n JOIN lesson_orders o ON o.id=? AND o.session_id=? WHERE n.id IN (?,?)`)
    .bind(order.id, session.id, notificationId, `${notificationId}-student`)
    .all<Notification & { status: string }>();
  if (notifications.length !== recipients.length) return reply({ error: 'Order email is missing.' }, 503);
  const sent = await Promise.all(notifications.map(notification => notification.status === 'sent' || deliver(notification)));
  if (sent.every(Boolean)) return reply({ received: true });
  return reply({ error: 'Order email has not been sent.' }, 503);
}

export async function redeemLessonCode(req: Request, db: D1Database, deliver: (notification:Notification)=>Promise<boolean>) {
  const payload = await req.json().catch(() => null) as { code?: unknown; target?: unknown; lesson?: unknown } | null;
  const code = typeof payload?.code === 'string' ? payload.code.trim().toUpperCase() : '';
  if (!/^[A-F0-9]{32}$/.test(code)) return reply({ error: 'Patikrinkite prieigos kodą.' }, 400);
  const live = (runtimeEnv as {LESSON_LIVE_ENABLED?:string}).LESSON_LIVE_ENABLED === 'true';
  const lesson = payload?.lesson;
  if (lesson !== undefined && (typeof lesson !== 'string' || !lessonByPath.has(lesson))) {
    return reply({error:'Pamoka nerasta.'},404);
  }
  if (await validPreviewCode(code)) {
    const remaining = Math.max(0, Math.floor((previewExpiresAt - Date.now()) / 1000));
    return Response.json({ destination: publicLessonUrl(lesson ?? '/pamokos') }, {
      headers: {
        'Cache-Control': 'no-store',
        'Set-Cookie': `${previewCookie}=${code}; Path=/; Max-Age=${remaining}; Secure; HttpOnly; SameSite=Lax`,
      },
    });
  }
  const teacherAccess = await redeemTeacherLessonCode(req,db,code,lesson);
  if (teacherAccess) return teacherAccess;
  const unbound = await redeemAccessCode(db,code,payload?.target,live,expiry,deliver,lesson);
  if (unbound) return unbound;
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code))),
    value => value.toString(16).padStart(2, '0')).join('');
  const order = await db.prepare('SELECT id, kind, offer_id, expires_at FROM lesson_orders WHERE code_hash=? AND expires_at>?')
    .bind(hash, Date.now()).first<{ id: string; kind: string; offer_id: string; expires_at: number }>();
  const offer = order && findOffer(order.kind, order.offer_id);
  if (!order || !offer) return reply({ error: 'Kodas neteisingas arba jo galiojimas baigėsi.' }, 404);
  if ((runtimeEnv as { LESSON_LIVE_ENABLED?: string }).LESSON_LIVE_ENABLED === 'true' && !order.id.startsWith('live_')) {
    return reply({ error: 'Tai bandomasis kodas. Mokamą pamoką atidaro po tikro mokėjimo gautas kodas.' }, 400);
  }
  const headers = new Headers({ 'Cache-Control': 'no-store' });
  const remaining = Math.max(0, Math.floor((order.expires_at - Date.now()) / 1000));
  const cookie = `math_lesson_${order.id.replace(/^live_/, '')}=${code}`;
  if (lesson) {
    const access = await purchasedLessonPaths(new Request(origin,{headers:{Cookie:cookie}}),db,live);
    if (!access.includes(lesson)) return reply({error:'Šis kodas nesuteikia prieigos prie šios pamokos.'},409);
  }
  headers.append('Set-Cookie', `${cookie}; Path=/; Max-Age=${remaining}; Secure; HttpOnly; SameSite=Lax`);
  return Response.json({ destination: publicLessonUrl(lesson ?? offer.destination) }, { headers });
}

export async function purchasedLessonPaths(req: Request, db: D1Database, live = (runtimeEnv as { LESSON_LIVE_ENABLED?: string }).LESSON_LIVE_ENABLED === 'true'): Promise<string[]> {
  const cookies = req.headers.get('Cookie') || '';
  const preview = cookies.match(/(?:^|;\s*)math_lesson_preview=([A-F0-9]{32})(?=;|$)/)?.[1];
  if (preview && await validPreviewCode(preview)) {
    const active = await activeLessonPaths(db);
    return [...lessonByPath.keys()].filter(path => !grade8PartTwoPaths.has(path) || active.has(path));
  }
  const codes = [...cookies.matchAll(/(?:^|;\s*)math_lesson_[0-9a-f-]{36}=([A-F0-9]{32})(?=;|$)/g)]
    .map(match => match[1]);
  const temporary = await teacherCodePaths(req,db);
  if (!codes.length) return temporary;
  const hashes = await Promise.all([...new Set(codes)].slice(0, 40).map(async code =>
    Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code))),
      value => value.toString(16).padStart(2, '0')).join('')));
  await ensureLessonPublication(db);
  const placeholders = hashes.map(() => '?').join(',');
  const { results } = await db.prepare(
    `SELECT o.kind, o.offer_id, p.paths FROM lesson_orders o LEFT JOIN lesson_order_publication p ON p.order_id=o.id WHERE o.expires_at>? AND substr(o.session_id, 1, 8) = ? AND o.code_hash IN (${placeholders})`,
  ).bind(Date.now(), live ? 'cs_live_' : 'cs_test_', ...hashes).all<{ kind: string; offer_id: string; paths: string | null }>();
  const paths = new Set([...temporary,...await purchasedCodePaths(db,hashes,live)]);
  let published: Set<string> | undefined;
  for (const order of results) {
    if (order.paths !== null) {
      for (const path of JSON.parse(order.paths) as string[]) paths.add(path);
      continue;
    }
    if (order.kind === 'lesson' || order.kind === 'lessons') {
      const offer = findOffer(order.kind, order.offer_id);
      if (offer?.kind === 'lessons') {
        for (const lesson of offer.lessons) paths.add(lesson.destination);
      } else if (offer) paths.add(offer.destination);
      continue;
    }
    for (const topic of topics) {
      if (order.kind === 'topic' && topic.id === order.offer_id ||
          order.kind === 'grade' && String(topic.grade) === order.offer_id) {
        // A legacy grade pass follows the catalogue. Never extend it to private
        // Part II material. Purchases with an explicit path snapshot stay intact.
        for (const lesson of topic.lessons) {
          if (grade8PartTwoPaths.has(lesson.path)) {
            published ??= await activeLessonPaths(db);
            if (!published.has(lesson.path)) continue;
          }
          paths.add(lesson.path);
        }
      }
    }
  }
  return [...paths];
}

export function catalogLessonPath(pathname: string): string | undefined {
  let path: string;
  try { path = decodeURIComponent(pathname); } catch { return; }
  path = path.replace(/\/+$/, '').replace(/(?:\/index\.html|\.html|\.js)$/, '');
  path = path.replace(/^\/pamokos\//, '/bandymai/');
  return lessonByPath.has(path) ? path : undefined;
}

export async function teacherTesterCode(code: string | undefined) {
  return code && await validPreviewCode(code) ? {code,expires:previewExpiresAt} : null;
}
