import { db } from '@/lib/db';
import { createGoodsReceipt } from '@/app/actions/erp';

export const metadata = { title: 'Goods Receipts (GRN) | ORGI ERP' };

export default async function GrnPage() {
  const [grns, approvedPos, warehouses] = await Promise.all([
    db.goodsReceipt.findMany({ orderBy: { createdAt: 'desc' }, include: { purchaseOrder: true, supplier: true, warehouse: true } }),
    db.purchaseOrder.findMany({ where: { status: { in: ['APPROVED', 'SENT', 'PARTIALLY_RECEIVED'] } } }),
    db.warehouse.findMany({ where: { isActive: true } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-admin-heading">Goods Receipt Notes (GRN)</h1>
        <p className="text-admin-muted text-sm mt-1">Record accepted deliveries into warehouse stock.</p>
      </div>

      <form action={createGoodsReceipt} className="bg-admin-surface p-6 rounded-lg border border-admin-border grid grid-cols-1 md:grid-cols-3 gap-4">
        <select name="purchaseOrderId" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm">
          <option value="">Select Approved PO *</option>
          {approvedPos.map((po) => <option key={po.id} value={po.id}>{po.poNumber}</option>)}
        </select>
        <select name="warehouseId" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm">
          <option value="">Select Warehouse *</option>
          {warehouses.map((w) => <option key={w.id} value={w.id}>{w.code} — {w.name}</option>)}
        </select>
        <input name="acceptedQty" type="number" step="0.01" min="0.01" placeholder="Accepted Quantity *" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <button type="submit" className="md:col-span-3 w-fit px-5 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
          Record GRN &amp; Update Stock
        </button>
      </form>

      <div className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-admin-elevated border-b border-admin-border text-xs uppercase text-admin-muted">
              <th className="py-3 px-6">GRN Number</th>
              <th className="py-3 px-6">PO Number</th>
              <th className="py-3 px-6">Supplier</th>
              <th className="py-3 px-6">Warehouse</th>
              <th className="py-3 px-6">Inspection</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-border/50">
            {grns.length === 0 ? (
              <tr><td colSpan={5} className="py-6 px-6 text-center text-admin-muted">No goods receipts recorded yet.</td></tr>
            ) : grns.map((g) => (
              <tr key={g.id}>
                <td className="py-3 px-6 font-medium text-admin-heading">{g.grnNumber}</td>
                <td className="py-3 px-6">{g.purchaseOrder?.poNumber}</td>
                <td className="py-3 px-6">{g.supplier?.name}</td>
                <td className="py-3 px-6">{g.warehouse?.name}</td>
                <td className="py-3 px-6"><span className="px-2 py-0.5 rounded text-xs bg-emerald-500/10 text-emerald-400">{g.inspectionStatus}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
