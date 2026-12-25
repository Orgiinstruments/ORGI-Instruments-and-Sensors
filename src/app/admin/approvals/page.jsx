import { db } from '@/lib/db';
import Link from 'next/link';
import { approveStaffUser, rejectStaffUser } from '@/app/actions/users';
import { decideRequisition, decidePurchaseOrder, decidePaymentRequest, decidePurchaseInvoice, decideCustomerInvoice } from '@/app/actions/erp';

export const metadata = { title: 'Central Approval Centre | ORGI Admin' };

export default async function CentralApprovalCentrePage() {
  const [pendingUsers, pendingPrs, pendingPos, pendingPayments, pendingInvoices, customerInvoices, pendingQuotes] = await Promise.all([
    db.user.findMany({ where: { role: 'PENDING' }, orderBy: { createdAt: 'desc' } }),
    db.purchaseRequisition.findMany({ where: { status: 'PENDING_APPROVAL' }, orderBy: { createdAt: 'desc' } }),
    db.purchaseOrder.findMany({ where: { status: 'PENDING_APPROVAL' }, include: { supplier: true }, orderBy: { createdAt: 'desc' } }),
    db.paymentRequest.findMany({ where: { status: 'PENDING_APPROVAL' }, include: { supplier: true }, orderBy: { createdAt: 'desc' } }),
    db.purchaseInvoice.findMany({ where: { status: 'PENDING_APPROVAL' }, include: { supplier: true }, orderBy: { createdAt: 'desc' } }),
    db.invoice.findMany({ where: { status: 'PENDING_APPROVAL' }, include: { customer: true }, orderBy: { createdAt: 'desc' } }),
    db.quotation.findMany({ where: { status: 'PENDING_APPROVAL' }, orderBy: { createdAt: 'desc' } }),
  ]);

  const totalPending = pendingUsers.length + pendingPrs.length + pendingPos.length + pendingPayments.length + pendingInvoices.length + customerInvoices.length + pendingQuotes.length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-admin-heading">Central Admin Approval Centre</h1>
        <p className="text-admin-muted text-sm mt-1">Unified governance queue ({totalPending} pending across Staff, Procurement, Finance).</p>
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

      <section className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border font-semibold">Quotation Review ({pendingQuotes.length})</div>
        {pendingQuotes.length ? pendingQuotes.map(q => <div key={q.id} className="px-6 py-4 border-b border-admin-border">
          <Link className="text-indigo-500 underline" href={`/admin/quotations/${q.id}`}>{q.quotationNumber} - {q.customerName}</Link>
        </div>) : <p className="p-6 text-sm text-admin-muted">No quotations awaiting review.</p>}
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
                <form action={decideRequisition} className="flex gap-2"><input type="hidden" name="id" value={pr.id} /><input type="hidden" name="decision" value="REJECTED" /><input name="reason" placeholder="Rejection reason" required className="border border-admin-border rounded px-2 text-xs" /><button className="px-3 py-1 rounded bg-red-600 text-white text-xs">REJECT</button></form>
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

      {/* Customer Invoices */}
      <section className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border font-semibold text-admin-heading">
          Customer Invoices ({customerInvoices.length})
        </div>
        <div className="divide-y divide-admin-border/50">
          {customerInvoices.length === 0 ? <p className="p-6 text-sm text-admin-muted">No pending customer invoices.</p> : customerInvoices.map((invoice) => (
            <div key={invoice.id} className="p-4 px-6 flex items-center justify-between gap-4 text-sm">
              <div>
                <p className="font-medium text-admin-heading">{invoice.invoiceNumber} · {invoice.customer.companyName}</p>
                <p className="text-admin-muted text-xs">INR {Number(invoice.grandTotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="flex gap-2">
                <form action={decideCustomerInvoice}><input type="hidden" name="id" value={invoice.id} /><input type="hidden" name="decision" value="ISSUED" /><button className="px-3 py-1 rounded bg-emerald-600 text-white text-xs">APPROVE</button></form>
                <form action={decideCustomerInvoice}><input type="hidden" name="id" value={invoice.id} /><input type="hidden" name="decision" value="CANCELLED" /><button className="px-3 py-1 rounded bg-red-600 text-white text-xs">REJECT</button></form>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Supplier Invoices */}
      <section className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border font-semibold text-admin-heading">
          Supplier Invoices ({pendingInvoices.length})
        </div>
        <div className="divide-y divide-admin-border/50">
          {pendingInvoices.length === 0 ? <p className="p-6 text-sm text-admin-muted">No pending supplier invoices.</p> : pendingInvoices.map((invoice) => (
            <div key={invoice.id} className="p-4 px-6 flex items-center justify-between gap-4 text-sm">
              <div>
                <p className="font-medium text-admin-heading">{invoice.internalNumber} · {invoice.supplier?.name}</p>
                <p className="text-admin-muted text-xs">Supplier invoice {invoice.supplierInvoiceNo} · INR {Number(invoice.grandTotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="flex gap-2">
                <form action={decidePurchaseInvoice}><input type="hidden" name="id" value={invoice.id} /><input type="hidden" name="decision" value="VERIFIED" /><button className="px-3 py-1 rounded bg-emerald-600 text-white text-xs">APPROVE</button></form>
                <form action={decidePurchaseInvoice}><input type="hidden" name="id" value={invoice.id} /><input type="hidden" name="decision" value="REJECTED" /><button className="px-3 py-1 rounded bg-red-600 text-white text-xs">REJECT</button></form>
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

    </div>
  );
}
