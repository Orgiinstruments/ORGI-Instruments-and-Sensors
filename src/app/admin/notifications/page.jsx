import { db } from '@/lib/db';
import { markNotificationRead } from '@/app/actions/governance';

export const metadata = { title: 'Notifications & Email Outbox | ORGI Admin' };

export default async function NotificationsCentrePage() {
  const [notifications, emails, events] = await Promise.all([
    db.notification.findMany({ take: 20, orderBy: { createdAt: 'desc' } }),
    db.emailDelivery.findMany({ take: 20, orderBy: { createdAt: 'desc' } }),
    db.businessEvent.findMany({ take: 15, orderBy: { createdAt: 'desc' } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-admin-heading">Notification &amp; Email Delivery Centre</h1>
        <p className="text-admin-muted text-sm mt-1">In-app Admin notifications, EmailDelivery outbox status, and BusinessEvent audit trail.</p>
      </div>

      <div className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border font-semibold text-admin-heading">In-App Notifications ({notifications.length})</div>
        <div className="divide-y divide-admin-border/50">
          {notifications.length === 0 ? <p className="p-6 text-sm text-admin-muted">No notifications yet.</p> : notifications.map((n) => (
            <div key={n.id} className="p-4 px-6 flex items-center justify-between text-sm">
              <div>
                <p className="font-medium text-admin-heading">{n.title}</p>
                <p className="text-xs text-admin-muted">{n.message}</p>
              </div>
              {!n.read && (
                <form action={markNotificationRead}>
                  <input type="hidden" name="id" value={n.id} />
                  <button className="px-2.5 py-1 rounded bg-blue-600 text-white text-xs">Mark Read</button>
                </form>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border font-semibold text-admin-heading">Email Delivery Outbox ({emails.length})</div>
        <div className="divide-y divide-admin-border/50">
          {emails.length === 0 ? <p className="p-6 text-sm text-admin-muted">No queued or sent emails yet.</p> : emails.map((e) => (
            <div key={e.id} className="p-4 px-6 flex items-center justify-between text-sm">
              <div>
                <p className="font-medium text-admin-heading">{e.subject}</p>
                <p className="text-xs text-admin-muted">To: {e.recipient} {e.lastError ? `• ${e.lastError}` : ''}</p>
              </div>
              <span className="px-2 py-0.5 rounded text-xs bg-blue-500/10 text-blue-400">{e.status}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border font-semibold text-admin-heading">Recent Business Events ({events.length})</div>
        <div className="divide-y divide-admin-border/50">
          {events.length === 0 ? <p className="p-6 text-sm text-admin-muted">No business events logged yet.</p> : events.map((ev) => (
            <div key={ev.id} className="p-4 px-6 flex items-center justify-between text-sm">
              <div>
                <p className="font-medium text-admin-heading">[{ev.module}] {ev.eventName}</p>
                <p className="text-xs text-admin-muted">{ev.summary}</p>
              </div>
              <span className="text-xs text-admin-muted">{new Date(ev.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
