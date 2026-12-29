import Link from 'next/link';
import { db } from '@/lib/db';

export default async function StaffHighlights({ userId }) {
  let pending = 0;
  let documents = 0;
  let visits = [];
  let followUps = [];
  let unread = 0;

  try {
    const today = new Date(new Date(new Date().getTime() + 330 * 60000).toISOString().slice(0, 10) + 'T00:00:00+05:30');
    const orders = await db.workOrder.findMany({ where: { assignedToId: userId }, select: { id: true } });
    [pending, documents, visits, followUps, unread] = await Promise.all([
      orders.length
        ? db.workChecklistItem.count({ where: { workOrderId: { in: orders.map(o => o.id) }, completedAt: null } })
        : 0,
      db.workspaceDocument.count({ where: { assignedToId: userId } }),
      db.serviceVisit.findMany({ where: { technicianId: userId, date: { gte: today }, status: { in: ['SCHEDULED', 'ASSIGNED', 'IN_PROGRESS'] } }, select: { id: true, date: true, customer: { select: { companyName: true } } }, orderBy: { date: 'asc' }, take: 5 }),
      db.followUp.findMany({ where: { userId, status: 'PENDING', date: { lt: today } }, select: { id: true, date: true, inquiryId: true, inquiry: { select: { referenceNumber: true } } }, orderBy: { date: 'asc' }, take: 5 }),
      db.notification.count({ where: { userId, read: false } }),
    ]);
  } catch {
    // Graceful fallback if DB temporarily unreachable
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className="p-5 rounded-md bg-admin-surface border border-admin-border space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-admin-heading pb-2 border-b border-admin-border">
          <Link href="/staff/service-visits" className="hover:text-accent transition-colors">Upcoming Visits</Link>
        </h3>
        {visits.length ? visits.map(v => (
          <p key={v.id} className="text-sm text-admin-text">
            {v.customer.companyName} — {v.date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
          </p>
        )) : <p className="text-xs text-admin-muted">No upcoming visits.</p>}
      </section>

      <section className="p-5 rounded-md bg-admin-surface border border-admin-border space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-admin-heading pb-2 border-b border-admin-border">
          <Link href="/staff/follow-ups" className="hover:text-accent transition-colors">Overdue Follow-ups</Link>
        </h3>
        {followUps.length ? followUps.map(f => (
          <p key={f.id} className="text-sm text-amber-300">
            <Link href={`/staff/records/inquiries/${f.inquiryId}`} className="hover:underline">
              {f.inquiry.referenceNumber}
            </Link> — {f.date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
          </p>
        )) : <p className="text-xs text-admin-muted">No overdue follow-ups.</p>}
      </section>

      {[
        ['/staff/tasks', 'View assigned tasks'],
        ['/staff/notifications', `Notifications · ${unread} unread`],
        ['/staff/checklists', `Checklist steps · ${pending} pending`],
        ['/staff/documents', `Assigned documents · ${documents}`],
        ['/staff/schedule', 'Open my calendar'],
        ['/staff/reports', 'Monthly work report'],
      ].map(([href, label]) => (
        <Link
          key={href}
          href={href}
          className="p-4 rounded-md bg-admin-surface border border-admin-border text-sm text-admin-heading hover:border-accent/60 hover:text-accent transition-colors"
        >
          {label}
        </Link>
      ))}
    </div>
  );
}
