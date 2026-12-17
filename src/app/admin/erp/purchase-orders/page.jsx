import { db } from '@/lib/db';
import { createPurchaseOrder, decidePurchaseOrder } from '@/app/actions/erp';

export const metadata = { title: 'Purchase Orders | ORGI ERP' };

export default async function PurchaseOrdersPage() {
  const [orders, suppliers, items] = await Promise.all([
    db.purchaseOrder.findMany({ orderBy: { createdAt: 'desc' }, include: { supplier: true } }),
    db.supplier.findMany({ where: { status: 'ACTIVE' }, orderBy: { name: 'asc' } }),
    db.erpItem.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-admin-heading">Purchase Orders</h1>
        <p className="text-admin-muted text-sm mt-1">Create purchase orders and manage Admin approvals.</p>
      </div>

      <form action={createPurchaseOrder} className="bg-admin-surface p-6 rounded-lg border border-admin-border grid grid-cols-1 md:grid-cols-5 gap-4">
        <select name="supplierId" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm">
          <option value="">Select Supplier *</option>
          {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select name="itemId" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm">
          <option value="">Select Item *</option>
          {items.map((i) => <option key={i.id} value={i.id}>{i.code} — {i.name}</option>)}
        </select>
        <input name="quantity" type="number" step="0.01" min="0.01" placeholder="Quantity *" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <input name="unitPrice" type="number" step="0.01" min="0" placeholder="Unit Price (INR) *" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <input name="gstRate" type="number" step="0.01" defaultValue="18" placeholder="GST %" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <button type="submit" className="md:col-span-5 w-fit px-5 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
          Create Purchase Order
        </button>
      </form>

      <div className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-admin-elevated border-b border-admin-border text-xs uppercase text-admin-muted">
              <th className="py-3 px-6">PO Number</th>
              <th className="py-3 px-6">Supplier</th>
              <th className="py-3 px-6">Grand Total</th>
              <th className="py-3 px-6">Status</th>
              <th className="py-3 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-border/50">
            {orders.length === 0 ? (
              <tr><td colSpan={5} className="py-6 px-6 text-center text-admin-muted">No purchase orders yet.</td></tr>
            ) : orders.map((po) => (
              <tr key={po.id}>
                <td className="py-3 px-6 font-medium text-admin-heading">{po.poNumber}</td>
                <td className="py-3 px-6">{po.supplier?.name}</td>
                <td className="py-3 px-6">₹{Number(po.grandTotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td className="py-3 px-6"><span className="px-2 py-0.5 rounded text-xs bg-blue-500/10 text-blue-400">{po.status}</span></td>
                <td className="py-3 px-6 text-right">
                  {po.status === 'PENDING_APPROVAL' && (
                    <div className="inline-flex gap-2">
                      <form action={decidePurchaseOrder}>
                        <input type="hidden" name="id" value={po.id} />
                        <input type="hidden" name="decision" value="APPROVED" />
                        <button type="submit" className="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs">Approve</button>
                      </form>
                      <form action={decidePurchaseOrder}>
                        <input type="hidden" name="id" value={po.id} />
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
