import { db } from '@/lib/db';
import { createPaymentRequest, decidePaymentRequest, recordSupplierPayment } from '@/app/actions/erp';

export const metadata = { title: 'Supplier Payments | ORGI ERP' };

export default async function SupplierPaymentsPage() {
  const [requests, suppliers] = await Promise.all([
    db.paymentRequest.findMany({ orderBy: { createdAt: 'desc' }, include: { supplier: true } }),
    db.supplier.findMany({ where: { status: 'ACTIVE' }, orderBy: { name: 'asc' } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-admin-heading">Supplier Payment Requests</h1>
        <p className="text-admin-muted text-sm mt-1">Independent payment approval workflow (separate from PO approval).</p>
      </div>

      <form action={createPaymentRequest} className="bg-admin-surface p-6 rounded-lg border border-admin-border grid grid-cols-1 md:grid-cols-4 gap-4">
        <select name="supplierId" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm">
          <option value="">Select Supplier *</option>
          {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <input name="amount" type="number" step="0.01" min="0.01" placeholder="Amount (INR) *" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <select name="paymentMethod" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm">
          <option value="NEFT">NEFT</option>
          <option value="RTGS">RTGS</option>
          <option value="IMPS">IMPS</option>
          <option value="UPI">UPI</option>
          <option value="BANK_TRANSFER">Bank Transfer</option>
          <option value="CHEQUE">Cheque</option>
        </select>
        <input name="notes" placeholder="Notes / Invoice Ref" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <button type="submit" className="md:col-span-4 w-fit px-5 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
          Submit Payment Request
        </button>
      </form>

      <div className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-admin-elevated border-b border-admin-border text-xs uppercase text-admin-muted">
              <th className="py-3 px-6">Request No</th>
              <th className="py-3 px-6">Supplier</th>
              <th className="py-3 px-6">Method</th>
              <th className="py-3 px-6 text-right">Amount</th>
              <th className="py-3 px-6">Status</th>
              <th className="py-3 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-border/50">
            {requests.length === 0 ? (
              <tr><td colSpan={6} className="py-6 px-6 text-center text-admin-muted">No payment requests yet.</td></tr>
            ) : requests.map((r) => (
              <tr key={r.id}>
                <td className="py-3 px-6 font-medium text-admin-heading">{r.requestNumber}</td>
                <td className="py-3 px-6">{r.supplier?.name}</td>
                <td className="py-3 px-6">{r.paymentMethod}</td>
                <td className="py-3 px-6 text-right">₹{Number(r.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td className="py-3 px-6"><span className="px-2 py-0.5 rounded text-xs bg-blue-500/10 text-blue-400">{r.status}</span></td>
                <td className="py-3 px-6 text-right">
                  {r.status === 'PENDING_APPROVAL' && (
                    <div className="inline-flex gap-2">
                      <form action={decidePaymentRequest}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="decision" value="APPROVED" />
                        <button type="submit" className="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs">Approve</button>
                      </form>
                      <form action={decidePaymentRequest}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="decision" value="REJECTED" />
                        <button type="submit" className="px-2.5 py-1 rounded bg-red-600 text-white text-xs">Reject</button>
                      </form>
                    </div>
                  )}
                  {r.status === 'APPROVED' && (
                    <form action={recordSupplierPayment} className="inline-flex items-center gap-2">
                      <input type="hidden" name="paymentRequestId" value={r.id} />
                      <input name="referenceNumber" placeholder="UTR / Ref #" className="px-2 py-1 rounded bg-admin-elevated border border-admin-border text-xs w-28" />
                      <button type="submit" className="px-2.5 py-1 rounded bg-blue-600 text-white text-xs">Record Payment</button>
                    </form>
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
