import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { db } from '@/lib/db';
import { submitStaffRequisition } from '@/app/actions/staffWorkspace';
import QuotationCreateForm from '@/app/admin/quotations/new/QuotationCreateForm';
import WorkspaceForm from '@/components/staff/WorkspaceForm';
import RequisitionForm from '@/components/staff/RequisitionForm';

const field = 'block w-full rounded border border-white/20 bg-[#0a0f1c] p-2 text-white';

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
    return <div className="max-w-xl space-y-4"><Link href="/staff/service-reports" className="text-cyan-300">Back to reports</Link>
      <h2 className="text-2xl font-semibold">Create Service Report</h2>
      {customers.length ? <WorkspaceForm operation="standalone-report" label="Save report">
        <label className="block text-sm">Customer<select name="customerId" required className={field} defaultValue=""><option value="">Select customer</option>{customers.map(c => <option key={c.id} value={c.id}>{c.companyName}</option>)}</select></label>
        {['workPerformed', 'observations', 'issues', 'recommendations', 'photos'].map((key, i) => <label key={key} className="block text-sm">{['Work performed', 'Observations', 'Issues', 'Recommendations', 'Attachment URLs, one per line'][i]}<textarea name={key} required={key === 'workPerformed'} className={field} /></label>)}
        <label className="block text-sm">Upload photos or documents, up to 700 KB total<input name="attachments" type="file" multiple accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx" className="block w-full" /></label>
      </WorkspaceForm> : <p>No assigned customer work is available.</p>}
    </div>;
  }
  if (section === 'inquiries') return <div className="max-w-xl space-y-4">
    <Link href="/staff/inquiries" className="text-cyan-300">Back to inquiries</Link>
    <h2 className="text-2xl font-semibold">Create Inquiry</h2>
    <WorkspaceForm operation="create-inquiry" label="Create inquiry">
      {['name', 'email', 'company', 'phone', 'service', 'message'].map(key => <label key={key} className="block capitalize text-sm">{key}
        {key === 'message' ? <textarea name={key} required className={field} /> : <input name={key} type={key === 'email' ? 'email' : 'text'} required={['name', 'email'].includes(key)} className={field} />}
      </label>)}
    </WorkspaceForm>
  </div>;

  if (section === 'quotations') {
    const [customers, inquiries] = await Promise.all([
      db.customer.findMany({ where: { inquiries: { some: { assignedToId: userId } } }, select: { id: true, companyName: true, contactPerson: true, email: true, phone: true, location: true }, orderBy: { companyName: 'asc' } }),
      db.inquiry.findMany({ where: { assignedToId: userId }, select: { id: true, referenceNumber: true, name: true, company: true, email: true, phone: true, service: true, message: true, location: true }, orderBy: { createdAt: 'desc' }, take: 100 }),
    ]);
    return <QuotationCreateForm customers={customers} inquiries={inquiries} staffWorkspace />;
  }

  if (section !== 'requisitions') notFound();
  const items = await db.erpItem.findMany({
    where: { isActive: true },
    select: { id: true, code: true, name: true, uom: true },
    orderBy: { code: 'asc' },
  });
  return <div className="max-w-2xl space-y-5">
    <Link href="/staff/requisitions" className="text-sm text-cyan-300">Back to my requisitions</Link>
    <h2 className="text-2xl font-semibold">Create Purchase Requisition</h2>
    {items.length === 0 ? <p>No active inventory items are available.</p> :
      <RequisitionForm items={items} action={submitStaffRequisition} />}
  </div>;
}
