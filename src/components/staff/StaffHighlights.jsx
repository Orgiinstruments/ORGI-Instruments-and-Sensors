import Link from 'next/link';
import { db } from '@/lib/db';

export default async function StaffHighlights({ userId }) {
  const today = new Date(new Date(new Date().getTime() + 330 * 60000).toISOString().slice(0, 10) + 'T00:00:00+05:30');
  const steps = db.workOrder.findMany({ where: { assignedToId: userId }, select: { id: true } })
    .then(orders => db.workChecklistItem.count({ where: { workOrderId: { in: orders.map(o => o.id) }, completedAt: null } }));
  const [pending, documents, visits, followUps, unread] = await Promise.all([
    steps,
    db.workspaceDocument.count({ where: { assignedToId: userId } }),
    db.serviceVisit.findMany({ where: { technicianId: userId, date: { gte: today }, status: { in: ['SCHEDULED', 'ASSIGNED', 'IN_PROGRESS'] } }, select: { id: true, date: true, customer: { select: { companyName: true } } }, orderBy: { date: 'asc' }, take: 5 }),
    db.followUp.findMany({ where: { userId, status: 'PENDING', date: { lt: today } }, select: { id: true, date: true, inquiryId: true, inquiry: { select: { referenceNumber: true } } }, orderBy: { date: 'asc' }, take: 5 }),
    db.notification.count({ where: { userId, read: false } }),
  ]);
  return <div className="grid gap-4 md:grid-cols-2">
    <section className="p-5 rounded-xl bg-[#0d1424] border border-white/10 space-y-2">
      <h3 className="font-semibold"><Link href="/staff/service-visits">Upcoming visits</Link></h3>
      {visits.length ? visits.map(v => <p key={v.id} className="text-sm text-white/70">{v.customer.companyName} - {v.date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>) : <p className="text-sm text-white/50">No upcoming visits.</p>}
    </section>
    <section className="p-5 rounded-xl bg-[#0d1424] border border-white/10 space-y-2">
      <h3 className="font-semibold"><Link href="/staff/follow-ups">Overdue follow-ups</Link></h3>
      {followUps.length ? followUps.map(f => <p key={f.id} className="text-sm text-amber-300"><Link href={`/staff/records/inquiries/${f.inquiryId}`}>{f.inquiry.referenceNumber}</Link> - {f.date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>) : <p className="text-sm text-white/50">No overdue follow-ups.</p>}
    </section>
    {[
      ['/staff/tasks', 'View assigned tasks'], ['/staff/notifications', `Notifications - ${unread} unread`],
      ['/staff/checklists', `Checklist steps - ${pending} pending`], ['/staff/documents', `Assigned documents - ${documents}`],
      ['/staff/schedule', 'Open my calendar'], ['/staff/reports', 'Monthly work report'],
    ].map(([href, label]) => <Link key={href} href={href} prefetch={false} className="p-4 rounded-lg border border-white/10 text-cyan-300">{label}</Link>)}
  </div>;
}
