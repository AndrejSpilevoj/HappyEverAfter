import { env } from 'cloudflare:workers';
import { gmailReady, type GoogleEnv } from '../../../../lib/google';
import { lessonCheckout } from '../../../../lib/lesson-payments';

export const dynamic = 'force-dynamic';

const bindings = env as GoogleEnv & {
  LESSON_LIVE_ENABLED?: string;
  STRIPE_LIVE_SECRET_KEY?: string;
  STRIPE_LIVE_WEBHOOK_SECRET?: string;
};
const origin = 'https://matematikabestreso.lt';
const headers = { 'Cache-Control': 'no-store' };

async function ready() {
  return Boolean(bindings.LESSON_LIVE_ENABLED === 'true' && bindings.DB &&
    /^(rk|sk)_live_/.test(bindings.STRIPE_LIVE_SECRET_KEY || '') &&
    bindings.STRIPE_LIVE_WEBHOOK_SECRET?.startsWith('whsec_') &&
    await gmailReady(bindings));
}

export async function GET() {
  return Response.json({ live: await ready() }, { headers });
}

export async function POST(request: Request) {
  if (request.headers.get('Origin') !== origin) {
    return Response.json({ error: 'Neteisinga užklausos kilmė.' }, { status: 403, headers });
  }
  if (!bindings.DB || !await ready()) {
    return Response.json({ error: 'Mokėjimai kol kas nepasiekiami.' }, { status: 503, headers });
  }
  try {
    return await lessonCheckout(request, bindings.DB, bindings, true);
  } catch {
    return Response.json({ error: 'Nepavyko atidaryti mokėjimo puslapio.' }, { status: 502, headers });
  }
}
