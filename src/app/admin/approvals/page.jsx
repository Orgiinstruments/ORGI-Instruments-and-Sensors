import { db } from '@/lib/db';
import { approveStaffUser, rejectStaffUser } from '@/app/actions/users';
import { decideRequisition, decidePurchaseOrder, decidePaymentRequest } from '@/app/actions/erp';
import { decideAiProposal } from '@/app/actions/governance';

export const metadata = { title: 'Central Approval Centre | ORGI Admin' };

export default async function CentralApprovalCentrePage() {
  const [pendingUsers, pendingPrs, pendingPos, pendingPayments, pendingAi] = await Promise.all([
    db.user.findMany({ where: { role: 'PENDING' }, orderBy: { createdAt: 'desc' } }),
    db.purchaseRequisition.findMany({ where: { status: 'PENDING_APPROVAL' }, orderBy: { createdAt: 'desc' } }),
    db.purchaseOrder.findMany({ where: { status: 'PENDING_APPROVAL' }, include: { supplier: true }, orderBy: { createdAt: 'desc' } }),
    db.paymentRequest.findMany({ where: { status: 'PENDING_APPROVAL' }, include: { supplier: true }, orderBy: { createdAt: 'desc' } }),
    db.aiProposal.findMany({ where: { status: 'PENDING_APPROVAL' }, orderBy: { createdAt: 'desc' } }),
  ]);

  const totalPending = pendingUsers.length + pendingPrs.length + pendingPos.length + pendingPayments.length + pendingAi.length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-admin-heading">Central Admin Approval Centre</h1>
        <p className="text-admin-muted text-sm mt-1">Unified governance queue ({totalPending} pending across Staff, Procurement, Finance &amp; AI).</p>
      </div>

      {/* Staff Approvals */}
      <section className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border font-semibold text-admin-heading">
          Staff Registrations ({pendingUsers.length})
        </div>
        <div className="divide-y divide-admin-border/50">
          {pendingUsers.length === 0 ? <p className="p-6 text-sm text-admin-muted">No pending staff registrations.</p> : pendingUsers.map((u) => (
            <div key={u.id} className="p-4 px-6 flex items-center justify-between text-sm">
              <div>
                <p className="font-medium text-admin-heading">{u.name || 'Unnamed Staff'}</p>
                <p className="text-admin-muted text-xs">{u.email}</p>
              </div>
              <div className="flex gap-2">
                <form action={approveStaffUser}><input type="hidden" name="userId" value={u.id} /><button className="px-3 py-1 rounded bg-emerald-600 text-white text-xs">APPROVE</button></form>
                <form action={rejectStaffUser}><input type="hidden" name="userId" value={u.id} /><button className="px-3 py-1 rounded bg-red-600 text-white text-xs">REJECT</button></form>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Purchase Requisitions */}
      <section className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border font-semibold text-admin-heading">
          Purchase Requisitions ({pendingPrs.length})
        </div>
        <div className="divide-y divide-admin-border/50">
          {pendingPrs.length === 0 ? <p className="p-6 text-sm text-admin-muted">No pending requisitions.</p> : pendingPrs.map((pr) => (
            <div key={pr.id} className="p-4 px-6 flex items-center justify-between text-sm">
              <div>
                <p className="font-medium text-admin-heading">{pr.prNumber} — ₹{Number(pr.totalEstimated).toLocaleString('en-IN')}</p>
                <p className="text-admin-muted text-xs">{pr.justification || 'No justification provided'}</p>
              </div>
              <div className="flex gap-2">
                <form action={decideRequisition}><input type="hidden" name="id" value={pr.id} /><input type="hidden" name="decision" value="APPROVED" /><button className="px-3 py-1 rounded bg-emerald-600 text-white text-xs">APPROVE</button></form>
                <form action={decideRequisition}><input type="hidden" name="id" value={pr.id} /><input type="hidden" name="decision" value="REJECTED" /><button className="px-3 py-1 rounded bg-red-600 text-white text-xs">REJECT</button></form>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Purchase Orders */}
      <section className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border font-semibold text-admin-heading">
          Purchase Orders ({pendingPos.length})
        </div>
        <div className="divide-y divide-admin-border/50">
          {pendingPos.length === 0 ? <p className="p-6 text-sm text-admin-muted">No pending purchase orders.</p> : pendingPos.map((po) => (
            <div key={po.id} className="p-4 px-6 flex items-center justify-between text-sm">
              <div>
                <p className="font-medium text-admin-heading">{po.poNumber} — {po.supplier?.name}</p>
                <p className="text-admin-muted text-xs">Total: ₹{Number(po.grandTotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="flex gap-2">
                <form action={decidePurchaseOrder}><input type="hidden" name="id" value={po.id} /><input type="hidden" name="decision" value="APPROVED" /><button className="px-3 py-1 rounded bg-emerald-600 text-white text-xs">APPROVE</button></form>
                <form action={decidePurchaseOrder}><input type="hidden" name="id" value={po.id} /><input type="hidden" name="decision" value="REJECTED" /><button className="px-3 py-1 rounded bg-red-600 text-white text-xs">REJECT</button></form>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Supplier Payments */}
      <section className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border font-semibold text-admin-heading">
          Supplier Payment Requests ({pendingPayments.length})
        </div>
        <div className="divide-y divide-admin-border/50">
          {pendingPayments.length === 0 ? <p className="p-6 text-sm text-admin-muted">No pending payment requests.</p> : pendingPayments.map((pay) => (
            <div key={pay.id} className="p-4 px-6 flex items-center justify-between text-sm">
              <div>
                <p className="font-medium text-admin-heading">{pay.requestNumber} — {pay.supplier?.name}</p>
                <p className="text-admin-muted text-xs">{pay.paymentMethod} • ₹{Number(pay.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="flex gap-2">
                <form action={decidePaymentRequest}><input type="hidden" name="id" value={pay.id} /><input type="hidden" name="decision" value="APPROVED" /><button className="px-3 py-1 rounded bg-emerald-600 text-white text-xs">APPROVE</button></form>
                <form action={decidePaymentRequest}><input type="hidden" name="id" value={pay.id} /><input type="hidden" name="decision" value="REJECTED" /><button className="px-3 py-1 rounded bg-red-600 text-white text-xs">REJECT</button></form>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* AI Proposals */}
      <section className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border font-semibold text-admin-heading">
          AI Business Proposals ({pendingAi.length})
        </div>
        <div className="divide-y divide-admin-border/50">
          {pendingAi.length === 0 ? <p className="p-6 text-sm text-admin-muted">No pending AI proposals.</p> : pendingAi.map((ai) => (
            <div key={ai.id} className="p-4 px-6 flex items-center justify-between gap-4 text-sm">
              <div>
                <p className="font-medium text-admin-heading">{ai.title} ({ai.category})</p>
                <p className="text-admin-muted text-xs mt-0.5">{ai.recommendedAction}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <form action={decideAiProposal}><input type="hidden" name="id" value={ai.id} /><input type="hidden" name="decision" value="APPROVED" /><button className="px-3 py-1 rounded bg-emerald-600 text-white text-xs">APPROVE</button></form>
                <form action={decideAiProposal}><input type="hidden" name="id" value={ai.id} /><input type="hidden" name="decision" value="REJECTED" /><button className="px-3 py-1 rounded bg-red-600 text-white text-xs">REJECT</button></form>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
