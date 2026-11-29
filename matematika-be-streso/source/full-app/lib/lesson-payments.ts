import { env as runtimeEnv } from 'cloudflare:workers';
import { findOffer, topics } from './lesson-offers';
import { createLessonCheckout, verifyLessonWebhook } from './lesson-stripe';

type PaymentEnv = {
  STRIPE_LIVE_SECRET_KEY?: string;
  STRIPE_LIVE_WEBHOOK_SECRET?: string;
  STRIPE_TEST_SECRET_KEY?: string;
  STRIPE_TEST_WEBHOOK_SECRET?: string;
};
type Notification = { id: string; recipient: string; subject: string; body: string };
type Order = { id: string; kind: string; offer_id: string; cents: number; session_id: string | null };
type Session = {
  id?: string; livemode?: boolean; client_reference_id?: string; mode?: string;
  payment_status?: string; currency?: string; amount_total?: number;
  customer_details?: { email?: string };
};

const origin = 'https://matematikabestreso.lt';
const hour = 3_600_000;
const reply = (data: unknown, status = 200) => Response.json(data, {
  status, headers: { 'Cache-Control': 'no-store' },
});

function expiry(kind: string, stamp: number) {
  if (kind === 'lesson') return stamp + 72 * hour;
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
  const body = await req.json().catch(() => null) as { kind?: unknown; id?: unknown } | null;
  const offer = findOffer(body?.kind, body?.id);
  if (!offer) return reply({ error: 'Pasirinkite galiojantį pasiūlymą.' }, 400);
  const order = (live ? 'live_' : '') + crypto.randomUUID();
  await db.prepare('INSERT INTO lesson_orders (id, kind, offer_id, cents) VALUES (?, ?, ?, ?)')
    .bind(order, offer.kind, offer.id, offer.cents).run();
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

  const order = await db.prepare('SELECT id, kind, offer_id, cents, session_id FROM lesson_orders WHERE id=?')
    .bind(session.client_reference_id).first<Order>();
  if (!order) return reply({ received: true });
  const offer = findOffer(order.kind, order.offer_id);
  const recipient = session.customer_details?.email;
  if (!offer || session.amount_total !== order.cents || !recipient || recipient.length > 254 ||
      (order.session_id && order.session_id !== session.id)) {
    return reply({ error: 'Checkout does not match lesson order.' }, 409);
  }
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
  const subject = live ? 'Prieiga prie matematikos pamokų' : 'Bandomoji prieiga prie matematikos pamokų';
  const body = `${offer.title}\n\nAtidaryti: ${link.href}\nPrieigos kodas: ${code}\nGalioja iki ${date} (Lietuvos laiku).\n\nNuorodą arba kodą galite persiųsti mokiniui.`;
  await db.batch([
    db.prepare('UPDATE lesson_orders SET session_id=?, code_hash=?, expires_at=? WHERE id=? AND session_id IS NULL')
      .bind(session.id, hash, expires, order.id),
    db.prepare("INSERT INTO notifications (id,recipient,subject,body,status,created) SELECT ?,?,?,?,'pending',? FROM lesson_orders WHERE id=? AND code_hash=? ON CONFLICT(id) DO NOTHING")
      .bind(notificationId, recipient, subject, body, new Date(confirmedAt).toISOString(), order.id, hash),
  ]);
  const notification = await db.prepare('SELECT id,recipient,subject,body,status FROM notifications WHERE id=?')
    .bind(notificationId).first<Notification & { status: string }>();
  if (!notification) return reply({ error: 'Order email is missing.' }, 503);
  if (notification.status === 'sent' || await deliver(notification)) return reply({ received: true });
  return reply({ error: 'Order email has not been sent.' }, 503);
}

export async function redeemLessonCode(req: Request, db: D1Database) {
  const payload = await req.json().catch(() => null) as { code?: unknown } | null;
  const code = typeof payload?.code === 'string' ? payload.code.trim().toUpperCase() : '';
  if (!/^[A-F0-9]{32}$/.test(code)) return reply({ error: 'Patikrinkite prieigos kodą.' }, 400);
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
  headers.append('Set-Cookie', `math_lesson_${order.id.replace(/^live_/, '')}=${code}; Path=/; Max-Age=${remaining}; Secure; HttpOnly; SameSite=Lax`);
  return Response.json({ destination: offer.destination }, { headers });
}

export async function purchasedLessonPaths(req: Request, db: D1Database, live = (runtimeEnv as { LESSON_LIVE_ENABLED?: string }).LESSON_LIVE_ENABLED === 'true'): Promise<string[]> {
  const cookies = req.headers.get('Cookie') || '';
  const codes = [...cookies.matchAll(/(?:^|;\s*)math_lesson_[0-9a-f-]{36}=([A-F0-9]{32})(?=;|$)/g)]
    .map(match => match[1]);
  if (!codes.length) return [];
  const hashes = await Promise.all([...new Set(codes)].slice(0, 40).map(async code =>
    Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code))),
      value => value.toString(16).padStart(2, '0')).join('')));
  const placeholders = hashes.map(() => '?').join(',');
  const { results } = await db.prepare(
    `SELECT kind, offer_id FROM lesson_orders WHERE expires_at>? AND substr(session_id, 1, 8) = ? AND code_hash IN (${placeholders})`,
  ).bind(Date.now(), live ? 'cs_live_' : 'cs_test_', ...hashes).all<{ kind: string; offer_id: string }>();
  const paths = new Set<string>();
  for (const order of results) {
    if (order.kind === 'lesson') {
      const offer = findOffer(order.kind, order.offer_id);
      if (offer) paths.add(offer.destination);
      continue;
    }
    for (const topic of topics) {
      if (order.kind === 'topic' && topic.id === order.offer_id ||
          order.kind === 'grade' && String(topic.grade) === order.offer_id) {
        for (const lesson of topic.lessons) paths.add(lesson.path);
      }
    }
  }
  return [...paths];
}

export function protectedLessonPath(pathname: string): string | undefined {
  let path: string;
  try { path = decodeURIComponent(pathname); } catch { return; }
  path = path.replace(/\/+$/, '').replace(/(?:\/index\.html|\.html|\.js)$/, '');
  return topics.some(topic => topic.lessons.some(lesson => lesson.path === path && !lesson.free)) ? path : undefined;
}
