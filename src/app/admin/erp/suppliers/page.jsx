import { db } from '@/lib/db';
import { createSupplier } from '@/app/actions/erp';

export const metadata = { title: 'Suppliers | ORGI ERP' };

export default async function SuppliersPage() {
  const suppliers = await db.supplier.findMany({ orderBy: { createdAt: 'desc' } });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-admin-heading">Supplier Directory</h1>
        <p className="text-admin-muted text-sm mt-1">Manage approved vendors, GSTIN, and payment terms.</p>
      </div>

      <form action={createSupplier} className="bg-admin-surface p-6 rounded-lg border border-admin-border grid grid-cols-1 md:grid-cols-3 gap-4">
        <input name="code" placeholder="Supplier Code (e.g. SUP-001)" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <input name="name" placeholder="Business Name *" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <input name="gstin" placeholder="GSTIN (15-char, optional)" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <input name="contactPerson" placeholder="Contact Person" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <input name="phone" placeholder="Phone" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <input name="email" type="email" placeholder="Email" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <button type="submit" className="md:col-span-3 w-fit px-5 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
          Add Supplier
        </button>
      </form>

      <div className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-admin-elevated border-b border-admin-border text-xs uppercase text-admin-muted">
              <th className="py-3 px-6">Code</th>
              <th className="py-3 px-6">Name</th>
              <th className="py-3 px-6">GSTIN</th>
              <th className="py-3 px-6">Terms</th>
              <th className="py-3 px-6">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-border/50">
            {suppliers.length === 0 ? (
              <tr><td colSpan={5} className="py-6 px-6 text-center text-admin-muted">No suppliers added yet.</td></tr>
            ) : suppliers.map((s) => (
              <tr key={s.id}>
                <td className="py-3 px-6 font-medium text-admin-heading">{s.code}</td>
                <td className="py-3 px-6">{s.name}</td>
                <td className="py-3 px-6 text-admin-muted">{s.gstin || '—'}</td>
                <td className="py-3 px-6 text-admin-muted">{s.paymentTerms}</td>
                <td className="py-3 px-6"><span className="px-2 py-0.5 rounded text-xs bg-emerald-500/10 text-emerald-400">{s.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
