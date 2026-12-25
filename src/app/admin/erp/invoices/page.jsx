import { db } from '@/lib/db';
import { createPurchaseInvoice } from '@/app/actions/erp';

export const metadata = { title: 'Purchase Invoices | ORGI ERP' };

export default async function PurchaseInvoicesPage() {
  const [invoices, suppliers] = await Promise.all([
    db.purchaseInvoice.findMany({ orderBy: { createdAt: 'desc' }, include: { supplier: true } }),
    db.supplier.findMany({ where: { status: 'ACTIVE' }, orderBy: { name: 'asc' } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-admin-heading">Supplier Purchase Invoices</h1>
        <p className="text-admin-muted text-sm mt-1">Submit supplier bills with GST details for Administrator approval.</p>
      </div>

      <form action={createPurchaseInvoice} className="bg-admin-surface p-6 rounded-lg border border-admin-border grid grid-cols-1 md:grid-cols-5 gap-4">
        <select name="supplierId" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm">
          <option value="">Select Supplier *</option>
          {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <input name="supplierInvoiceNo" placeholder="Supplier Invoice No *" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <input name="taxableValue" type="number" step="0.01" min="0.01" placeholder="Taxable Value (INR) *" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <input name="gstRate" type="number" step="0.01" defaultValue="18" placeholder="GST %" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <select name="isInterState" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm">
          <option value="false">Intra-State (CGST + SGST)</option>
          <option value="true">Inter-State (IGST)</option>
        </select>
        <button type="submit" className="md:col-span-5 w-fit px-5 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
          Submit Purchase Invoice
        </button>
      </form>

      <div className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-admin-elevated border-b border-admin-border text-xs uppercase text-admin-muted">
              <th className="py-3 px-6">Internal No</th>
              <th className="py-3 px-6">Supplier Inv No</th>
              <th className="py-3 px-6">Supplier</th>
              <th className="py-3 px-6 text-right">Grand Total</th>
              <th className="py-3 px-6 text-right">Outstanding</th>
              <th className="py-3 px-6">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-border/50">
            {invoices.length === 0 ? (
              <tr><td colSpan={6} className="py-6 px-6 text-center text-admin-muted">No purchase invoices recorded yet.</td></tr>
            ) : invoices.map((inv) => (
              <tr key={inv.id}>
                <td className="py-3 px-6 font-medium text-admin-heading">{inv.internalNumber}</td>
                <td className="py-3 px-6">{inv.supplierInvoiceNo}</td>
                <td className="py-3 px-6">{inv.supplier?.name}</td>
                <td className="py-3 px-6 text-right">₹{Number(inv.grandTotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td className="py-3 px-6 text-right font-medium">₹{Number(inv.outstandingAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td className="py-3 px-6"><span className="px-2 py-0.5 rounded text-xs bg-blue-500/10 text-blue-400">{inv.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
