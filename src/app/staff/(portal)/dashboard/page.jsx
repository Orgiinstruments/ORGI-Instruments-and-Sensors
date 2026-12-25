import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { db } from '@/lib/db';
import { ClipboardList, MessageSquare, Wrench } from 'lucide-react';
import Link from 'next/link';

export const metadata = {
  title: 'Staff Dashboard | ORGI Instruments & Sensors',
};

export default async function StaffDashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id || '';

  let stats = {
    openInquiries: 0,
    activeWorkOrders: 0,
    myRequisitions: 0,
  };
  let recentInquiries = [];
  let myReqs = [];
  let upcomingVisits = [];
  let overdueFollowUps = [];
  let unread = 0;
  let pendingSteps = 0;
  let assignedDocuments = 0;
  let dbUnavailable = false;

  try {
    const assignedOrders = await db.workOrder.findMany({ where: { assignedToId: userId }, select: { id: true } });
    [pendingSteps, assignedDocuments] = await Promise.all([
      db.workChecklistItem.count({ where: { workOrderId: { in: assignedOrders.map(o => o.id) }, completedAt: null } }),
      db.workspaceDocument.count({ where: { assignedToId: userId } }),
    ]);
    const today = new Date(new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10) + 'T00:00:00+05:30');
    [upcomingVisits, overdueFollowUps, unread] = await Promise.all([
      db.serviceVisit.findMany({ where: { technicianId: userId, date: { gte: today }, status: { in: ['SCHEDULED', 'ASSIGNED', 'IN_PROGRESS'] } }, include: { customer: true }, orderBy: { date: 'asc' }, take: 5 }),
      db.followUp.findMany({ where: { userId, status: 'PENDING', date: { lt: today } }, include: { inquiry: true }, orderBy: { date: 'asc' }, take: 5 }),
      db.notification.count({ where: { userId, read: false } }),
    ]);
    const openInquiries = await db.inquiry.count({
      where: { assignedToId: userId, status: { in: ['NEW', 'CONTACTED', 'REQUIREMENT_VERIFIED', 'QUOTATION'] } },
    });
    const activeWorkOrders = await db.workOrder.count({
      where: { assignedToId: userId, status: { in: ['IN_PROGRESS', 'SCHEDULED', 'ASSIGNED'] } },
    });
    const myRequisitions = await db.purchaseRequisition.count({
      where: { requestedById: userId },
    });
    stats = { openInquiries, activeWorkOrders, myRequisitions };

    recentInquiries = await db.inquiry.findMany({
      where: { assignedToId: userId },
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: { id: true, name: true, company: true, service: true, status: true, createdAt: true },
    });

    myReqs = await db.purchaseRequisition.findMany({
      where: { requestedById: userId },
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: { id: true, prNumber: true, status: true, totalEstimated: true, createdAt: true },
    });
  } catch {
    dbUnavailable = true;
  }

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h2 className="text-2xl font-heading font-semibold text-white">
          Welcome, {session?.user?.name || 'Staff Member'}
        </h2>
        <p className="text-sm text-white/55 mt-1">
          View assigned operations, inquiries, and your requisition statuses. All approvals are handled exclusively by the Administrator (jkporgi@gmail.com).
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="p-5 rounded-xl bg-[#0d1424] border border-white/10 space-y-2">
          <h3 className="font-semibold"><Link href="/staff/service-visits">Upcoming visits</Link></h3>
          {upcomingVisits.length ? upcomingVisits.map(v => <p key={v.id} className="text-sm text-white/70">{v.customer.companyName} - {v.date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>) : <p className="text-sm text-white/50">No upcoming visits.</p>}
        </section>
        <section className="p-5 rounded-xl bg-[#0d1424] border border-white/10 space-y-2">
          <h3 className="font-semibold"><Link href="/staff/follow-ups">Overdue follow-ups</Link></h3>
          {overdueFollowUps.length ? overdueFollowUps.map(f => <p key={f.id} className="text-sm text-amber-300"><Link href={`/staff/records/inquiries/${f.inquiryId}`}>{f.inquiry.referenceNumber}</Link> - {f.date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>) : <p className="text-sm text-white/50">No overdue follow-ups.</p>}
        </section>
        <Link href="/staff/tasks" className="p-4 rounded-lg border border-white/10 text-cyan-300">View assigned tasks</Link>
        <Link href="/staff/notifications" className="p-4 rounded-lg border border-white/10 text-cyan-300">Notifications · {unread} unread</Link>
        <Link href="/staff/checklists" className="p-4 rounded-lg border border-white/10 text-cyan-300">Checklist steps · {pendingSteps} pending</Link>
        <Link href="/staff/documents" className="p-4 rounded-lg border border-white/10 text-cyan-300">Assigned documents · {assignedDocuments}</Link>
        <Link href="/staff/schedule" className="p-4 rounded-lg border border-white/10 text-cyan-300">Open my calendar</Link>
        <Link href="/staff/reports" className="p-4 rounded-lg border border-white/10 text-cyan-300">Monthly work report</Link>
      </div>

      {dbUnavailable && (
        <div className="p-4 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-200 text-sm">
          Database is temporarily unreachable. Live records will appear automatically once connected.
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-[#0d1424] border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <Link href="/staff/inquiries" className="text-xs uppercase tracking-wider text-white/50 hover:text-white">My Open Inquiries</Link>
            <MessageSquare size={16} className="text-cyan-400" />
          </div>
          <div className="text-3xl font-bold text-white">{stats.openInquiries}</div>
        </div>

        <div className="p-5 rounded-xl bg-[#0d1424] border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <Link href="/staff/work-orders" className="text-xs uppercase tracking-wider text-white/50 hover:text-white">My Active Work Orders</Link>
            <Wrench size={16} className="text-blue-400" />
          </div>
          <div className="text-3xl font-bold text-white">{stats.activeWorkOrders}</div>
        </div>

        <div className="p-5 rounded-xl bg-[#0d1424] border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <Link href="/staff/requisitions" className="text-xs uppercase tracking-wider text-white/50 hover:text-white">My Requisitions</Link>
            <ClipboardList size={16} className="text-emerald-400" />
          </div>
          <div className="text-3xl font-bold text-white">{stats.myRequisitions}</div>
        </div>

      </div>

      {/* Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl bg-[#0d1424] border border-white/10">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white/80 mb-4">
            <Link href="/staff/inquiries">Recent Assigned Inquiries</Link>
          </h3>
          {recentInquiries.length === 0 ? (
            <p className="text-xs text-white/40 py-6 text-center">No inquiries found.</p>
          ) : (
            <div className="divide-y divide-white/5">
              {recentInquiries.map((inq) => (
                <div key={inq.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <div className="text-white font-medium truncate">{inq.name}</div>
                    <div className="text-xs text-white/50 truncate">{inq.service || inq.company || 'General'}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-white/10 text-cyan-300 shrink-0">
                    {inq.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 rounded-xl bg-[#0d1424] border border-white/10">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white/80 mb-4">
            <Link href="/staff/requisitions">My Purchase Requisitions</Link>
          </h3>
          {myReqs.length === 0 ? (
            <p className="text-xs text-white/40 py-6 text-center">No requisitions submitted yet.</p>
          ) : (
            <div className="divide-y divide-white/5">
              {myReqs.map((pr) => (
                <div key={pr.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <div className="text-white font-medium">{pr.prNumber}</div>
                    <div className="text-xs text-white/50">
                      ₹{Number(pr.totalEstimated || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-white/10 text-amber-300 shrink-0">
                    {pr.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
