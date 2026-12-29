import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { db } from '@/lib/db';
import { submitStaffRequisition } from '@/app/actions/staffWorkspace';
import QuotationCreateForm from '@/app/admin/quotations/new/QuotationCreateForm';
import WorkspaceForm from '@/components/staff/WorkspaceForm';
import RequisitionForm from '@/components/staff/RequisitionForm';
import { ArrowLeft } from 'lucide-react';

const field = 'block w-full rounded-md border border-admin-border bg-admin-bg px-3 py-2 text-sm text-admin-heading placeholder:text-admin-muted focus:outline-none focus:border-accent transition-colors';

function FormShell({ backHref, backLabel, title, children }) {
  return (
    <div className="max-w-2xl space-y-5 pb-8">
      <Link href={backHref} className="inline-flex items-center gap-1.5 text-xs text-admin-muted hover:text-accent transition-colors">
        <ArrowLeft size={13} /> {backLabel}
      </Link>
      <div className="pb-3 border-b border-admin-border">
        <p className="text-[10px] font-heading uppercase tracking-[0.22em] text-accent mb-1">Staff Workspace</p>
        <h2 className="text-2xl font-heading font-bold text-admin-heading">{title}</h2>
      </div>
      <div className="p-6 rounded-md bg-admin-surface border border-admin-border">
        {children}
      </div>
    </div>
  );
}

export default async function NewStaffRecord({ params }) {
  const { section } = await params;
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  if (section === 'service-reports') {
    const [orders, visits] = await Promise.all([
      db.workOrder.findMany({ where: { assignedToId: userId }, select: { customer: { select: { id: true, companyName: true } } } }),
      db.serviceVisit.findMany({ where: { technicianId: userId }, select: { customer: { select: { id: true, companyName: true } } } }),
    ]);
    const customers = [...new Map([...orders, ...visits].map(x => [x.customer.id, x.customer])).values()];
    return (
      <FormShell backHref="/staff/service-reports" backLabel="Back to service reports" title="Create Service Report">
        {customers.length ? (
          <WorkspaceForm operation="standalone-report" label="Save report">
            <label className="block space-y-1">
              <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">Customer</span>
              <select name="customerId" required className={field} defaultValue="">
                <option value="">Select customer</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.companyName}</option>)}
              </select>
            </label>
            {['workPerformed', 'observations', 'issues', 'recommendations', 'photos'].map((key, i) => (
              <label key={key} className="block space-y-1">
                <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">
                  {['Work performed', 'Observations', 'Issues', 'Recommendations', 'Attachment URLs, one per line'][i]}
                </span>
                <textarea name={key} required={key === 'workPerformed'} className={field} rows={3} />
              </label>
            ))}
            <label className="block space-y-1">
              <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">
                Upload photos or documents (up to 700 KB total)
              </span>
              <input name="attachments" type="file" multiple accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx" className="block w-full text-xs text-admin-text" />
            </label>
          </WorkspaceForm>
        ) : <p className="text-sm text-admin-muted">No assigned customer work is available.</p>}
      </FormShell>
    );
  }

  if (section === 'inquiries') {
    return (
      <FormShell backHref="/staff/inquiries" backLabel="Back to inquiries" title="Create Inquiry">
        <WorkspaceForm operation="create-inquiry" label="Create inquiry">
          {['name', 'email', 'company', 'phone', 'service', 'message'].map(key => (
            <label key={key} className="block space-y-1">
              <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted capitalize">{key}</span>
              {key === 'message'
                ? <textarea name={key} required className={field} rows={4} />
                : <input name={key} type={key === 'email' ? 'email' : 'text'} required={['name', 'email'].includes(key)} className={field} />}
            </label>
          ))}
        </WorkspaceForm>
      </FormShell>
    );
  }

  if (section === 'quotations') {
    const [customers, inquiries] = await Promise.all([
      db.customer.findMany({ where: { inquiries: { some: { assignedToId: userId } } }, select: { id: true, companyName: true, contactPerson: true, email: true, phone: true, location: true }, orderBy: { companyName: 'asc' } }),
      db.inquiry.findMany({ where: { OR: [{ assignedToId: userId }, { assignedToId: null, status: 'NEW' }] }, select: { id: true, referenceNumber: true, name: true, company: true, email: true, phone: true, service: true, message: true, location: true }, orderBy: { createdAt: 'desc' }, take: 100 }),
    ]);
    return <QuotationCreateForm customers={customers} inquiries={inquiries} staffWorkspace />;
  }

  if (section !== 'requisitions') notFound();
  const items = await db.erpItem.findMany({
    where: { isActive: true },
    select: { id: true, code: true, name: true, uom: true },
    orderBy: { code: 'asc' },
  });

  return (
    <FormShell backHref="/staff/requisitions" backLabel="Back to my requisitions" title="Create Purchase Requisition">
      {items.length === 0
        ? <p className="text-sm text-admin-muted">No active inventory items are available.</p>
        : <RequisitionForm items={items} action={submitStaffRequisition} />}
    </FormShell>
  );
}
