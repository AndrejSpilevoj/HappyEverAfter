import type { CodeLine } from './access-codes';
import type { Offer } from './lesson-offers';

const stripeVersion = '2026-11-18.endive';
const checkoutEndpoint = 'https://api.stripe.com/v1/checkout/sessions';

export async function createLessonCheckout(
  key: string,
  offer: Offer | {kind: 'codes'; lines:CodeLine[]},
  origin: string,
  orderId: string,
  live = false,
): Promise<string> {
  if (!(live ? /^(sk|rk)_live_/ : /^(sk|rk)_test_/).test(key)) throw new Error('Incorrect Stripe key mode');
  const cancelUrl = new URL('/prieiga', origin);
  if (offer.kind === 'topic') {
    cancelUrl.searchParams.set('tema', offer.id);
    cancelUrl.searchParams.set('planas', 'tema');
  } else if (offer.kind === 'lesson') {
    const [topic, lesson] = offer.id.split('-');
    cancelUrl.searchParams.set('tema', topic);
    cancelUrl.searchParams.set('pamoka', lesson);
  } else if (offer.kind === 'lessons') {
    cancelUrl.searchParams.set('klase', String(offer.grade));
    cancelUrl.searchParams.set('pamokos', offer.id);
  } else if (offer.kind === 'grade') {
    cancelUrl.searchParams.set('klase', offer.id);
    cancelUrl.searchParams.set('planas', 'kursas');
  }
  const form = new URLSearchParams({
    mode: 'payment',
    locale: 'lt',
    success_url: new URL('/prieiga?mokejimas=laukiama', origin).href,
    cancel_url: cancelUrl.href,
    client_reference_id: orderId,
    integration_identifier: 'math-lessons-xqjfmwka',
  });
  const items = offer.kind === 'codes' ? offer.lines :
    (offer.kind === 'lessons' ? offer.lessons : [offer]).map(item => ({...item,quantity:1}));
  items.forEach((item, index) => {
    const prefix = `line_items[${index}]`;
    form.set(`${prefix}[quantity]`, String(item.quantity));
    form.set(`${prefix}[price_data][currency]`, 'eur');
    form.set(`${prefix}[price_data][unit_amount]`, String(item.cents));
    form.set(`${prefix}[price_data][product_data][name]`, item.title);
  });
  const response = await fetch(checkoutEndpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Stripe-Version': stripeVersion,
      'Idempotency-Key': `lesson-order-${orderId}`,
    },
    body: form,
  });
  if (!response.ok) throw new Error(`Stripe Checkout returned HTTP ${response.status}`);
  const session = await response.json() as { url?: string; livemode?: boolean };
  if (session.livemode !== live || !session.url ||
      new URL(session.url).origin !== 'https://checkout.stripe.com') {
    throw new Error('Unexpected Stripe Checkout session');
  }
  return session.url;
}

export async function verifyLessonWebhook(
  rawBody: string,
  signature: string,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): Promise<boolean> {
  const fields = signature.split(',').map(field => field.trim());
  const timestamps = fields.filter(field => field.startsWith('t='));
  const timestamp = timestamps[0]?.slice(2);
  if (timestamps.length !== 1 || !/^\d+$/.test(timestamp) ||
      Math.abs(nowSeconds - Number(timestamp)) > 300) return false;
  const signatures = fields.filter(field => /^v1=[0-9a-f]{64}$/.test(field));
  if (!signatures.length || !secret.startsWith('whsec_')) return false;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'],
  );
  const message = encoder.encode(`${timestamp}.${rawBody}`);
  for (const field of signatures) {
    const bytes = Uint8Array.from(field.slice(3).match(/../g)!, pair => parseInt(pair, 16));
    if (await crypto.subtle.verify('HMAC', key, bytes, message)) return true;
  }
  return false;
}
