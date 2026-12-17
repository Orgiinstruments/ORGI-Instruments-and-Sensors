import { db } from '@/lib/db';
import Link from 'next/link';
import { Building2, ClipboardList, FileText, Banknote, Package, AlertTriangle } from 'lucide-react';

export const metadata = { title: 'ORGI Enterprise ERP | Dashboard' };

export default async function ErpDashboardPage() {
  const [
    supplierCount,
    pendingPrCount,
    openPoCount,
    pendingPayCount,
    itemCount,
    invoiceAgg,
    recentPos,
  ] = await Promise.all([
    db.supplier.count({ where: { status: 'ACTIVE' } }),
    db.purchaseRequisition.count({ where: { status: 'PENDING_APPROVAL' } }),
    db.purchaseOrder.count({ where: { status: { in: ['PENDING_APPROVAL', 'APPROVED', 'SENT', 'PARTIALLY_RECEIVED'] } } }),
    db.paymentRequest.count({ where: { status: 'PENDING_APPROVAL' } }),
    db.erpItem.count({ where: { isActive: true } }),
    db.purchaseInvoice.aggregate({ _sum: { grandTotal: true, outstandingAmount: true } }),
    db.purchaseOrder.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { supplier: { select: { name: true } } },
    }),
  ]);

  const cards = [
    { label: 'Active Suppliers', value: supplierCount, href: '/admin/erp/suppliers', icon: Building2 },
    { label: 'Pending Requisitions', value: pendingPrCount, href: '/admin/erp/requisitions', icon: ClipboardList },
    { label: 'Open Purchase Orders', value: openPoCount, href: '/admin/erp/purchase-orders', icon: FileText },
    { label: 'Pending Payment Approvals', value: pendingPayCount, href: '/admin/erp/payments', icon: AlertTriangle },
    { label: 'Active ERP Items', value: itemCount, href: '/admin/erp/inventory', icon: Package },
    { label: 'Outstanding AP (INR)', value: `₹${Number(invoiceAgg._sum.outstandingAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, href: '/admin/erp/invoices', icon: Banknote },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-admin-heading">ORGI Enterprise ERP</h1>
        <p className="text-admin-muted text-sm mt-1">Procurement, Inventory, Suppliers, Accounts Payable &amp; Accounting.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.label} href={c.href} className="p-5 rounded-lg bg-admin-surface border border-admin-border hover:border-blue-500/50 transition-colors flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-admin-muted">{c.label}</p>
                <p className="text-2xl font-bold text-admin-heading mt-1">{c.value}</p>
              </div>
              <Icon className="text-blue-500" size={24} />
            </Link>
          );
        })}
      </div>

      <div className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border flex items-center justify-between">
          <h2 className="font-semibold text-admin-heading">Recent Purchase Orders</h2>
          <Link href="/admin/erp/purchase-orders" className="text-xs text-blue-500 hover:underline">View All</Link>
        </div>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-admin-elevated border-b border-admin-border text-xs uppercase text-admin-muted">
              <th className="py-3 px-6">PO Number</th>
              <th className="py-3 px-6">Supplier</th>
              <th className="py-3 px-6">Status</th>
              <th className="py-3 px-6 text-right">Total (INR)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-border/50">
            {recentPos.length === 0 ? (
              <tr><td colSpan={4} className="py-6 px-6 text-center text-admin-muted">No purchase orders recorded yet.</td></tr>
            ) : recentPos.map((po) => (
              <tr key={po.id}>
                <td className="py-3 px-6 font-medium text-admin-heading">{po.poNumber}</td>
                <td className="py-3 px-6 text-admin-muted">{po.supplier?.name}</td>
                <td className="py-3 px-6"><span className="px-2 py-0.5 rounded text-xs bg-blue-500/10 text-blue-400">{po.status}</span></td>
                <td className="py-3 px-6 text-right font-medium">₹{Number(po.grandTotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
