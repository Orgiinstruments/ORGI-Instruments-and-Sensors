import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { db } from '@/lib/db';
import { ClipboardList, MessageSquare, Wrench, AlertTriangle } from 'lucide-react';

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
    lowStockCount: 0,
  };
  let recentInquiries = [];
  let myReqs = [];
  let dbUnavailable = false;

  try {
    const openInquiries = await db.inquiry.count({
      where: { status: { in: ['NEW', 'CONTACTED', 'REQUIREMENT_VERIFIED', 'QUOTATION'] } },
    });
    const activeWorkOrders = await db.workOrder.count({
      where: { status: { in: ['IN_PROGRESS', 'SCHEDULED'] } },
    });
    const myRequisitions = await db.purchaseRequisition.count({
      where: { requestedById: userId },
    });
    const items = await db.erpItem.findMany({
      where: { isActive: true },
      select: { currentStock: true, reorderLevel: true },
    });
    const lowStockCount = items.filter(
      (i) => Number(i.currentStock || 0) <= Number(i.reorderLevel || 0)
    ).length;

    stats = { openInquiries, activeWorkOrders, myRequisitions, lowStockCount };

    recentInquiries = await db.inquiry.findMany({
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

      {dbUnavailable && (
        <div className="p-4 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-200 text-sm">
          Database is temporarily unreachable. Live records will appear automatically once connected.
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[#0d1424] border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-wider text-white/50">Open Inquiries</span>
            <MessageSquare size={16} className="text-cyan-400" />
          </div>
          <div className="text-3xl font-bold text-white">{stats.openInquiries}</div>
        </div>

        <div className="p-5 rounded-xl bg-[#0d1424] border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-wider text-white/50">Active Work Orders</span>
            <Wrench size={16} className="text-blue-400" />
          </div>
          <div className="text-3xl font-bold text-white">{stats.activeWorkOrders}</div>
        </div>

        <div className="p-5 rounded-xl bg-[#0d1424] border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-wider text-white/50">My Requisitions</span>
            <ClipboardList size={16} className="text-emerald-400" />
          </div>
          <div className="text-3xl font-bold text-white">{stats.myRequisitions}</div>
        </div>

        <div className="p-5 rounded-xl bg-[#0d1424] border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-wider text-white/50">Low Stock Alerts</span>
            <AlertTriangle size={16} className="text-amber-400" />
          </div>
          <div className="text-3xl font-bold text-white">{stats.lowStockCount}</div>
        </div>
      </div>

      {/* Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl bg-[#0d1424] border border-white/10">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white/80 mb-4">
            Recent Customer Inquiries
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
            My Purchase Requisitions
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
