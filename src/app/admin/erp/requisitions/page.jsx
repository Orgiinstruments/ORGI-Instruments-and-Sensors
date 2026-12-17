import { db } from '@/lib/db';
import { createRequisition, decideRequisition } from '@/app/actions/erp';

export const metadata = { title: 'Purchase Requisitions | ORGI ERP' };

export default async function RequisitionsPage() {
  const [requisitions, items] = await Promise.all([
    db.purchaseRequisition.findMany({ orderBy: { createdAt: 'desc' }, include: { items: { include: { item: true } } } }),
    db.erpItem.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-admin-heading">Purchase Requisitions</h1>
        <p className="text-admin-muted text-sm mt-1">Submit internal purchase requests for Admin approval.</p>
      </div>

      <form action={createRequisition} className="bg-admin-surface p-6 rounded-lg border border-admin-border grid grid-cols-1 md:grid-cols-4 gap-4">
        <select name="itemId" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm">
          <option value="">Select Item *</option>
          {items.map((i) => <option key={i.id} value={i.id}>{i.code} — {i.name}</option>)}
        </select>
        <input name="quantity" type="number" step="0.01" min="0.01" placeholder="Quantity *" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <input name="estimatedPrice" type="number" step="0.01" min="0" placeholder="Est. Unit Price (INR)" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <input name="justification" placeholder="Justification" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <button type="submit" className="md:col-span-4 w-fit px-5 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
          Submit Requisition
        </button>
      </form>

      <div className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-admin-elevated border-b border-admin-border text-xs uppercase text-admin-muted">
              <th className="py-3 px-6">PR Number</th>
              <th className="py-3 px-6">Item</th>
              <th className="py-3 px-6">Est. Total</th>
              <th className="py-3 px-6">Status</th>
              <th className="py-3 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-border/50">
            {requisitions.length === 0 ? (
              <tr><td colSpan={5} className="py-6 px-6 text-center text-admin-muted">No requisitions yet.</td></tr>
            ) : requisitions.map((pr) => (
              <tr key={pr.id}>
                <td className="py-3 px-6 font-medium text-admin-heading">{pr.prNumber}</td>
                <td className="py-3 px-6">{pr.items[0]?.item?.name || '—'}</td>
                <td className="py-3 px-6">₹{Number(pr.totalEstimated).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td className="py-3 px-6"><span className="px-2 py-0.5 rounded text-xs bg-blue-500/10 text-blue-400">{pr.status}</span></td>
                <td className="py-3 px-6 text-right">
                  {pr.status === 'PENDING_APPROVAL' && (
                    <div className="inline-flex gap-2">
                      <form action={decideRequisition}>
                        <input type="hidden" name="id" value={pr.id} />
                        <input type="hidden" name="decision" value="APPROVED" />
                        <button type="submit" className="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs">Approve</button>
                      </form>
                      <form action={decideRequisition}>
                        <input type="hidden" name="id" value={pr.id} />
                        <input type="hidden" name="decision" value="REJECTED" />
                        <button type="submit" className="px-2.5 py-1 rounded bg-red-600 text-white text-xs">Reject</button>
                      </form>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
