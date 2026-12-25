import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireOwnerAdmin } from '@/lib/authGuard';
import { db } from '@/lib/db';
import { Panel } from '@/components/workspace/BusinessFields';
import ReportFiles from '@/components/workspace/ReportFiles';
import PrintButton from '@/components/staff/PrintButton';

export default async function CustomerTimeline({ params }) {
  await requireOwnerAdmin();
  const { view, id } = await params;
  if (view === 'service-reports') {
    const report = await db.serviceReport.findUnique({ where: { id }, include: { customer: true } });
    if (!report) notFound();
    let photos = [];
    try { photos = JSON.parse(report.photos || '[]'); } catch { /* Older report without attachments. */ }
    return <div className="space-y-4 max-w-3xl"><Link href="/admin/business/service-reports" className="underline print:hidden">Back to reports</Link>
      <PrintButton /><h1 className="text-2xl font-bold">{report.reportNumber}</h1>
      <Panel title={report.customer.companyName}><p>{report.date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
        {Object.entries({ 'Work performed': report.workPerformed, Observations: report.observations, Issues: report.issues, Recommendations: report.recommendations }).map(([label, value]) => value && <div key={label}><h3 className="font-semibold">{label}</h3><p className="whitespace-pre-wrap">{value}</p></div>)}
      </Panel><Panel title="Attachments"><ReportFiles photos={photos} /></Panel>
    </div>;
  }
  if (view !== 'customers') notFound();
  const customer = await db.customer.findUnique({ where: { id }, include: {
    inquiries: { include: { followUps: true, notes: true } }, quotations: true, workOrders: true, serviceVisits: true,
    serviceReports: { select: { id: true, date: true, reportNumber: true, workPerformed: true } }, invoices: true,
  } });
  if (!customer) notFound();
  const timeline = [
    ...customer.inquiries.map(x => ({ id: x.id, date: x.createdAt, title: 'Inquiry ' + x.referenceNumber, status: x.status, href: '/admin/inquiries/' + x.id })),
    ...customer.inquiries.flatMap(x => x.followUps.map(f => ({ id: f.id, date: f.date, title: 'Follow-up ' + x.referenceNumber, status: f.note, href: '/admin/inquiries/' + x.id }))),
    ...customer.inquiries.flatMap(x => x.notes.map(n => ({ id: n.id, date: n.createdAt, title: 'Inquiry note ' + x.referenceNumber, status: n.note, href: '/admin/inquiries/' + x.id }))),
    ...customer.quotations.map(x => ({ id: x.id, date: x.createdAt, title: 'Quotation ' + x.quotationNumber, status: x.status, href: '/admin/quotations/' + x.id })),
    ...customer.workOrders.map(x => ({ id: x.id, date: x.createdAt, title: 'Work order ' + x.workOrderNumber, status: x.status, href: '/admin/work-orders/' + x.id })),
    ...customer.serviceVisits.map(x => ({ id: x.id, date: x.date, title: 'Service visit', status: x.status, href: '/admin/field-service' })),
    ...customer.serviceReports.map(x => ({ id: x.id, date: x.date, title: 'Service report ' + x.reportNumber, status: x.workPerformed, href: '/admin/business/service-reports/' + x.id })),
    ...customer.invoices.map(x => ({ id: x.id, date: x.issueDate || x.createdAt, title: 'Invoice ' + x.invoiceNumber, status: x.status, href: '/admin/billing/' + x.id })),
  ].sort((a, b) => b.date - a.date);
  const docs = await db.workspaceDocument.findMany({ where: { customerId: id }, orderBy: { createdAt: 'desc' } });
  return <div className="space-y-5 max-w-4xl"><Link href="/admin/business/customers" className="underline">Back to customers</Link>
    <h1 className="text-2xl font-bold">{customer.companyName}</h1><p>{customer.contactPerson} · {customer.email} · {customer.phone}</p>
    <Panel title="Customer timeline">{timeline.length ? timeline.map(t => <div key={t.id} className="border-b border-current/15 py-3">
      <p className="text-xs">{t.date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
      {t.href ? <Link href={t.href} className="underline">{t.title}</Link> : <p>{t.title}</p>}<p className="text-sm">{t.status}</p>
    </div>) : <p>No activity recorded.</p>}</Panel>
    <Panel title="Customer documents">{docs.map(d => <p key={d.id}><a href={d.url} className="underline" target="_blank" rel="noreferrer">{d.title}</a></p>)}</Panel>
  </div>;
}
