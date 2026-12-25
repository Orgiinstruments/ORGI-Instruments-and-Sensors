import { db } from '@/lib/db';
import { processEmailOutbox } from './emailWorker';
import { publishEvent } from './eventPublisher';

export async function publishBusinessEvent(event) {
  return publishEvent({
    db,
    dispatch: (id) => processEmailOutbox(1, id),
    adminEmail: process.env.BUSINESS_NOTIFICATION_EMAIL || 'jkporgi@gmail.com',
    siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000').replace(/\/$/, ''),
    logError: (step, err) => console.error(`[EventBus] ${step}:`, err?.message),
  }, event);
}
