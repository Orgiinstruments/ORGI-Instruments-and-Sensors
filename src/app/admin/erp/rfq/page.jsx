import { db } from '@/lib/db';
import { createRfqAction, recordSupplierQuotationAction, selectWinningQuotationAction } from '@/app/actions/erp';

export const metadata = { title: 'RFQ & Supplier Comparison | ORGI ERP' };

export default async function RfqComparisonPage() {
  const [rfqs, suppliers, approvedPrs] = await Promise.all([
    db.rfq.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        quotations: {
          orderBy: { grandTotal: 'asc' },
          include: { supplier: true },
        },
      },
    }),
    db.supplier.findMany({ where: { status: 'ACTIVE' }, orderBy: { name: 'asc' } }),
    db.purchaseRequisition.findMany({ where: { status: 'APPROVED' }, orderBy: { createdAt: 'desc' } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-admin-heading">RFQ &amp; Supplier Quotation Comparison</h1>
        <p className="text-admin-muted text-sm mt-1">Compare supplier quotes ranked by landed cost &amp; delivery. Only Admin can award a supplier.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form action={createRfqAction} className="bg-admin-surface p-6 rounded-lg border border-admin-border space-y-3">
          <h2 className="font-semibold text-admin-heading text-sm">Create RFQ</h2>
          <input name="title" placeholder="RFQ Title (e.g. RTD Pt100 Sensors Batch) *" required className="w-full px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
          <select name="requisitionId" className="w-full px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm">
            <option value="">Link Approved Requisition (Optional)</option>
            {approvedPrs.map((pr) => <option key={pr.id} value={pr.id}>{pr.prNumber}</option>)}
          </select>
          <input name="notes" placeholder="Technical Notes" className="w-full px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
          <button type="submit" className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">Create RFQ</button>
        </form>

        <form action={recordSupplierQuotationAction} className="bg-admin-surface p-6 rounded-lg border border-admin-border space-y-3">
          <h2 className="font-semibold text-admin-heading text-sm">Record Supplier Quotation</h2>
          <div className="grid grid-cols-2 gap-3">
            <select name="rfqId" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm">
              <option value="">Select RFQ *</option>
              {rfqs.map((r) => <option key={r.id} value={r.id}>{r.rfqNumber} — {r.title}</option>)}
            </select>
            <select name="supplierId" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm">
              <option value="">Select Supplier *</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input name="quotationNumber" placeholder="Quote Ref No *" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
            <input name="subtotal" type="number" step="0.01" min="0.01" placeholder="Subtotal (INR) *" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
            <input name="taxAmount" type="number" step="0.01" defaultValue="0" placeholder="GST Tax (INR)" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
            <input name="freightCharges" type="number" step="0.01" defaultValue="0" placeholder="Freight (INR)" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
            <input name="deliveryDays" type="number" defaultValue="7" placeholder="Delivery (Days)" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
            <input name="paymentTerms" defaultValue="Net 30" placeholder="Payment Terms" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
          </div>
          <button type="submit" className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">Record Quotation</button>
        </form>
      </div>

      <div className="space-y-6">
        {rfqs.length === 0 ? (
          <div className="bg-admin-surface p-6 rounded-lg border border-admin-border text-sm text-admin-muted">No RFQs created yet.</div>
        ) : rfqs.map((rfq) => (
          <div key={rfq.id} className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
            <div className="px-6 py-4 border-b border-admin-border flex items-center justify-between">
              <div>
                <span className="font-semibold text-admin-heading">{rfq.rfqNumber} — {rfq.title}</span>
              </div>
              <span className="px-2 py-0.5 rounded text-xs bg-blue-500/10 text-blue-400">{rfq.status}</span>
            </div>
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-admin-elevated border-b border-admin-border text-xs uppercase text-admin-muted">
                  <th className="py-3 px-6">Supplier</th>
                  <th className="py-3 px-6">Quote No</th>
                  <th className="py-3 px-6">Delivery</th>
                  <th className="py-3 px-6 text-right">Landed Total</th>
                  <th className="py-3 px-6 text-right">Admin Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-border/50">
                {rfq.quotations.length === 0 ? (
                  <tr><td colSpan={5} className="py-4 px-6 text-admin-muted">No supplier quotes recorded yet.</td></tr>
                ) : rfq.quotations.map((q, idx) => (
                  <tr key={q.id} className={q.isSelected ? 'bg-emerald-500/5' : ''}>
                    <td className="py-3 px-6 font-medium text-admin-heading">
                      {q.supplier?.name} {idx === 0 && <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400">Lowest Cost</span>}
                    </td>
                    <td className="py-3 px-6">{q.quotationNumber}</td>
                    <td className="py-3 px-6">{q.deliveryDays ?? '—'} days</td>
                    <td className="py-3 px-6 text-right font-semibold">₹{Number(q.grandTotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    <td className="py-3 px-6 text-right">
                      {q.isSelected ? (
                        <span className="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs">Awarded</span>
                      ) : (
                        <form action={selectWinningQuotationAction}>
                          <input type="hidden" name="rfqId" value={rfq.id} />
                          <input type="hidden" name="quoteId" value={q.id} />
                          <button type="submit" className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs">Approve &amp; Award</button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
}
