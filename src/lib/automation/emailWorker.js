import { db } from '@/lib/db';
import { getActiveEmailProvider, sendEmailViaProvider } from './emailProvider';
import { MAX_EMAIL_ATTEMPTS, emailFailureState } from './emailRetry';

/**
 * Durable EmailDelivery Outbox Processor.
 * Marks status = 'SENT' and deliveryStatus = 'ACCEPTED' upon provider API acceptance.
 * Final 'DELIVERED' / 'BOUNCED' / 'COMPLAINED' status is reconciled via Resend webhooks.
 */
export async function processEmailOutbox(limit = 20, deliveryId = null) {
  const activeProvider = getActiveEmailProvider();
  const pending = await db.emailDelivery.findMany({
    where: {
      ...(deliveryId ? { id: deliveryId } : {}),
      attempts: { lt: MAX_EMAIL_ATTEMPTS },
      OR: [
        { status: { in: ['QUEUED', 'RETRYING'] } },
        { status: 'FAILED', attempts: 0, lastError: 'SMTP_HOST or SMTP_PASS not configured' },
      ],
    },
    orderBy: { createdAt: 'asc' },
    take: limit,
  });

  let sent = 0;
  let failed = 0;

  for (const item of pending) {
    const claimed = await db.emailDelivery.updateMany({
      where: { id: item.id, status: item.status },
      data: { status: 'PROCESSING' },
    });
    if (claimed.count === 0) continue;

    if (!activeProvider) {
      await db.emailDelivery.update({
        where: { id: item.id },
        data: {
          status: 'RETRYING',
          lastError: 'SMTP_HOST not configured',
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
      const failure = emailFailureState(item.attempts);
      await db.emailDelivery.update({
        where: { id: item.id },
        data: {
          status: failure.status,
          attempts: failure.attempts,
          lastError: err?.message || 'Email provider error',
        },
      });
      failed += 1;
    }
  }

  return { processed: pending.length, sent, failed };
}
