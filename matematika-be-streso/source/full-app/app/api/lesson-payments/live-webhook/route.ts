import { env } from 'cloudflare:workers';
import { gmailSend, type GoogleEnv } from '../../../../lib/google';
import { lessonWebhook } from '../../../../lib/lesson-payments';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const bindings = env as GoogleEnv & { STRIPE_LIVE_WEBHOOK_SECRET?: string };
  const db = bindings.DB;
  if (!db || !bindings.STRIPE_LIVE_WEBHOOK_SECRET) {
    return new Response('Live webhook is not configured.', { status: 503 });
  }
  return lessonWebhook(request, db, bindings, async notification => {
    const claimed = await db.prepare(
      "UPDATE notifications SET status='sending', attempts=attempts+1 WHERE id=? AND status IN ('pending','failed') AND attempts<5 RETURNING id",
    ).bind(notification.id).first();
    if (!claimed) return false;
    let status = 'failed';
    try {
      if (await gmailSend(bindings, notification)) status = 'sent';
    } catch (error) {
      if (error && typeof error === 'object' && 'uncertain' in error && error.uncertain) {
        status = 'unknown';
      }
    }
    await db.prepare('UPDATE notifications SET status=? WHERE id=?')
      .bind(status, notification.id).run();
    return status === 'sent';
  }, true);
}
