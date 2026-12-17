import { db } from '@/lib/db';
import { processEmailOutbox } from './emailWorker';

const ADMIN_EMAIL = 'jkporgi@gmail.com';

/**
 * Centralized Event & Notification Publisher.
 * 1. Persists a BusinessEvent audit record.
 * 2. Creates an instant in-app Notification for the Admin (using exact Prisma fields).
 * 3. Queues an idempotent EmailDelivery outbox record and dispatches immediately via SMTP.
 * Never throws or rolls back committed business transactions if email/notification delivery fails.
 */
export async function publishBusinessEvent({
  eventName,
  module,
  actorId = null,
  entityType,
  entityId,
  severity = 'INFO',
  summary,
  metadata = null,
  notifyAdminEmail = true,
  dispatchImmediately = true,
  correlationId = null,
}) {
  try {
    const corrId = correlationId || `${module}-${entityId}-${Date.now()}`;

    await db.businessEvent.create({
      data: {
        eventName,
        module,
        actorId,
        entityType,
        entityId: String(entityId),
        severity,
        summary,
        metadata: metadata ? JSON.stringify(metadata) : null,
        correlationId: corrId,
      },
    });

    // Notify authorized Admin in-app using exact Prisma Notification schema fields
    const adminUser = await db.user.findUnique({
      where: { email: ADMIN_EMAIL },
      select: { id: true, email: true },
    });

    if (adminUser) {
      await db.notification.create({
        data: {
          userId: adminUser.id,
          type: eventName,
          title: `[${module}] ${eventName.replace(/_/g, ' ')}`,
          message: summary,
          entityType,
          entityId: String(entityId),
          read: false,
        },
      });
    }

    if (notifyAdminEmail) {
      const idempotencyKey = `${eventName}:${entityType}:${entityId}:${corrId}`;
      const hasProvider = Boolean(process.env.SMTP_HOST && process.env.SMTP_PASS);
      await db.emailDelivery.upsert({
        where: { idempotencyKey },
        update: {},
        create: {
          recipient: ADMIN_EMAIL,
          subject: `[ORGI ${module}] ${eventName.replace(/_/g, ' ')}`,
          bodyText: [
            `ORGI Instruments & Sensors — Automated Notification`,
            ``,
            `Event: ${eventName}`,
            `Module: ${module}`,
            `Severity: ${severity}`,
            `Summary: ${summary}`,
            `Reference: ${entityType} (${entityId})`,
            `Timestamp (IST): ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`,
            ``,
            `Review in Admin Panel: ${(process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000')}/admin/approvals`,
          ].join('\n'),
          provider: 'SMTP',
          status: hasProvider ? 'QUEUED' : 'FAILED',
          lastError: hasProvider ? null : 'SMTP_HOST or SMTP_PASS not configured',
          idempotencyKey,
        },
      });

      // Attempt instant SMTP dispatch while preserving durable retry queue on failure
      if (dispatchImmediately && hasProvider) {
        await processEmailOutbox(5).catch((err) => {
          console.error('[EventBus] Instant email dispatch deferred to retry queue:', err?.message);
        });
      }
    }

    return { ok: true, correlationId: corrId };
  } catch (err) {
    console.error('[EventBus] Non-fatal notification error:', err?.message);
    return { ok: false };
  }
}
