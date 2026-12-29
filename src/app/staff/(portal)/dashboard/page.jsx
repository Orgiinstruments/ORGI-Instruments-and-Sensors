import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { db } from '@/lib/db';
import { ClipboardList, MessageSquare, Wrench, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import StaffHighlights from '@/components/staff/StaffHighlights';

export const metadata = {
  title: 'Staff Dashboard | ORGI Instruments & Sensors',
};

export default async function StaffDashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id || '';

  const staffInquiryWhere = {
    OR: [
      { assignedToId: userId },
      { assignedToId: null, status: 'NEW' },
    ],
  };

  let stats = {
    openInquiries: 0,
    activeWorkOrders: 0,
    myRequisitions: 0,
  };
  let recentInquiries = [];
  let myReqs = [];
  let dbUnavailable = false;

  try {
    const [openInquiries, activeWorkOrders, myRequisitions, inquiries, requisitions] = await Promise.all([
      db.inquiry.count({
        where: {
          AND: [
            staffInquiryWhere,
            { status: { in: ['NEW', 'CONTACTED', 'REQUIREMENT_VERIFIED', 'QUOTATION'] } },
          ],
        },
      }),
      db.workOrder.count({ where: { assignedToId: userId, status: { in: ['IN_PROGRESS', 'SCHEDULED', 'ASSIGNED'] } } }),
      db.purchaseRequisition.count({ where: { requestedById: userId } }),
      db.inquiry.findMany({
        where: staffInquiryWhere,
        orderBy: { createdAt: 'desc' },
        take: 8,
        select: { id: true, referenceNumber: true, name: true, company: true, service: true, status: true, createdAt: true },
      }),
      db.purchaseRequisition.findMany({
        where: { requestedById: userId },
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: { id: true, prNumber: true, status: true, totalEstimated: true, createdAt: true },
      }),
    ]);
    stats = { openInquiries, activeWorkOrders, myRequisitions };
    recentInquiries = inquiries;
    myReqs = requisitions;
  } catch {
    dbUnavailable = true;
  }

  return (
    <div className="space-y-8 max-w-6xl pb-8">
      <div>
        <h2 className="text-2xl font-heading font-bold text-admin-heading">
          Welcome, {session?.user?.name || 'Staff Member'}
        </h2>
        <p className="text-sm text-admin-muted mt-1">
          View new customer inquiries, assigned operations, and your requisition statuses. Approvals are handled by the Administrator (jkporgi@gmail.com).
        </p>
      </div>

      <Suspense fallback={<p className="text-sm text-admin-muted">Loading work highlights...</p>}>
        <StaffHighlights userId={userId} />
      </Suspense>

      {dbUnavailable && (
        <div className="p-4 rounded-md border border-amber-500/30 bg-amber-500/10 text-amber-200 text-sm">
          Database is temporarily unreachable. Live records will appear automatically once connected.
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link href="/staff/inquiries" className="group p-5 rounded-md bg-admin-surface border border-admin-border hover:border-admin-muted transition-colors relative">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs uppercase tracking-wider text-admin-muted font-medium">Open &amp; New Requests</span>
            <div className="w-8 h-8 rounded-md bg-accent/10 border border-accent/25 flex items-center justify-center">
              <MessageSquare size={14} className="text-accent" />
            </div>
          </div>
          <div className="text-3xl font-bold font-heading text-admin-heading">{stats.openInquiries}</div>
          <ArrowRight size={13} className="absolute bottom-4 right-4 text-admin-muted opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>

        <Link href="/staff/work-orders" className="group p-5 rounded-md bg-admin-surface border border-admin-border hover:border-admin-muted transition-colors relative">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs uppercase tracking-wider text-admin-muted font-medium">My Active Work Orders</span>
            <div className="w-8 h-8 rounded-md bg-sky-500/10 border border-sky-500/25 flex items-center justify-center">
              <Wrench size={14} className="text-sky-400" />
            </div>
          </div>
          <div className="text-3xl font-bold font-heading text-admin-heading">{stats.activeWorkOrders}</div>
          <ArrowRight size={13} className="absolute bottom-4 right-4 text-admin-muted opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>

        <Link href="/staff/requisitions" className="group p-5 rounded-md bg-admin-surface border border-admin-border hover:border-admin-muted transition-colors relative">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs uppercase tracking-wider text-admin-muted font-medium">My Requisitions</span>
            <div className="w-8 h-8 rounded-md bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center">
              <ClipboardList size={14} className="text-emerald-400" />
            </div>
          </div>
          <div className="text-3xl font-bold font-heading text-admin-heading">{stats.myRequisitions}</div>
          <ArrowRight size={13} className="absolute bottom-4 right-4 text-admin-muted opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>
      </div>

      {/* Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-md bg-admin-surface border border-admin-border">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-admin-border">
            <h3 className="text-xs font-bold uppercase tracking-wider text-admin-heading">
              <Link href="/staff/inquiries">New &amp; Assigned Inquiries</Link>
            </h3>
            <Link href="/staff/inquiries" className="text-[11px] text-accent hover:underline">View all →</Link>
          </div>
          {recentInquiries.length === 0 ? (
            <p className="text-xs text-admin-muted py-6 text-center">No inquiries found.</p>
          ) : (
            <div className="divide-y divide-admin-border/60">
              {recentInquiries.map((inq) => (
                <Link
                  key={inq.id}
                  href={`/staff/records/inquiries/${inq.id}`}
                  className="py-3 flex items-center justify-between gap-3 text-sm hover:bg-admin-elevated/50 px-2 -mx-2 rounded-md transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-admin-heading font-medium truncate">
                      {inq.name} <span className="text-[11px] font-normal text-admin-muted">· {inq.referenceNumber}</span>
                    </div>
                    <div className="text-xs text-admin-muted truncate">{inq.service || inq.company || 'General'}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-admin-elevated border border-admin-border text-accent shrink-0">
                    {inq.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 rounded-md bg-admin-surface border border-admin-border">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-admin-border">
            <h3 className="text-xs font-bold uppercase tracking-wider text-admin-heading">
              <Link href="/staff/requisitions">My Purchase Requisitions</Link>
            </h3>
            <Link href="/staff/requisitions/new" className="text-[11px] text-accent hover:underline">Create new →</Link>
          </div>
          {myReqs.length === 0 ? (
            <p className="text-xs text-admin-muted py-6 text-center">No requisitions submitted yet.</p>
          ) : (
            <div className="divide-y divide-admin-border/60">
              {myReqs.map((pr) => (
                <div key={pr.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <div className="text-admin-heading font-medium">{pr.prNumber}</div>
                    <div className="text-xs text-admin-muted">
                      ₹{Number(pr.totalEstimated || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-admin-elevated border border-admin-border text-amber-300 shrink-0">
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
