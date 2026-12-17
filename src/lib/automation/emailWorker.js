import { db } from '@/lib/db';
import { getActiveEmailProvider, sendEmailViaProvider } from './emailProvider';

const MAX_RETRIES = 5;

/**
 * Durable EmailDelivery Outbox Processor.
 * Marks status = 'SENT' and deliveryStatus = 'ACCEPTED' upon provider API acceptance.
 * Final 'DELIVERED' / 'BOUNCED' / 'COMPLAINED' status is reconciled via Resend webhooks.
 */
export async function processEmailOutbox(limit = 20) {
  const activeProvider = getActiveEmailProvider();
  const pending = await db.emailDelivery.findMany({
    where: {
      status: { in: ['QUEUED', 'RETRYING'] },
      attempts: { lt: MAX_RETRIES },
    },
    orderBy: { createdAt: 'asc' },
    take: limit,
  });

  let sent = 0;
  let failed = 0;

  for (const item of pending) {
    const claimed = await db.emailDelivery.updateMany({
      where: { id: item.id, status: { in: ['QUEUED', 'RETRYING'] } },
      data: { status: 'PROCESSING' },
    });
    if (claimed.count === 0) continue;

    if (!activeProvider) {
      await db.emailDelivery.update({
        where: { id: item.id },
        data: {
          status: 'FAILED',
          attempts: { increment: 1 },
          lastError: 'No email provider configured (RESEND_API_KEY or SMTP_HOST)',
        },
      });
      failed += 1;
      continue;
    }

    try {
      const res = await sendEmailViaProvider({
        to: item.recipient,
        subject: item.subject,
        text: item.bodyText,
        idempotencyKey: item.idempotencyKey,
      });

      await db.emailDelivery.update({
        where: { id: item.id },
        data: {
          provider: res.provider,
          providerMessageId: res.providerMessageId,
          deliveryStatus: 'ACCEPTED',
          status: 'SENT',
          attempts: { increment: 1 },
          sentAt: new Date(),
          lastError: null,
        },
      });
      sent += 1;
    } catch (err) {
      const nextAttempts = item.attempts + 1;
      await db.emailDelivery.update({
        where: { id: item.id },
        data: {
          status: nextAttempts >= MAX_RETRIES ? 'FAILED' : 'RETRYING',
          attempts: nextAttempts,
          lastError: err?.message || 'Email provider error',
        },
      });
      failed += 1;
    }
  }

  return { processed: pending.length, sent, failed };
}
