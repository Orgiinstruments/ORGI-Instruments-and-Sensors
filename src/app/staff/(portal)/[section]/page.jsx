import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { db } from '@/lib/db';
import { startServiceVisit, completeServiceVisit } from '@/app/actions/fieldService';
import WorkspaceForm from '@/components/staff/WorkspaceForm';
import { BusinessForm, Panel } from '@/components/workspace/BusinessFields';
import BusinessCalendar from '@/components/workspace/BusinessCalendar';
import ReportTable from '@/components/workspace/ReportTable';
import { loadSchedule } from '@/lib/workspace/schedule';
import { managementReport } from '@/lib/workspace/reports';

const date = value => value ? new Date(value).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }) : '-';
const money = value => `INR ${Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
const contains = value => ({ contains: value, mode: 'insensitive' });
const field = 'rounded-md border border-admin-border bg-admin-bg p-2 text-admin-heading';
const linked = ['inquiries', 'work-orders', 'quotations', 'service-reports', 'equipment'];
const filterStatuses = ['NEW', 'CONTACTED', 'REQUIREMENT_VERIFIED', 'QUOTATION', 'NEGOTIATION', 'WON', 'LOST', 'CLOSED', 'DRAFT', 'PENDING', 'PENDING_APPROVAL', 'APPROVED_DRAFT', 'RETURNED_FOR_REVISION', 'APPROVED', 'REJECTED', 'SCHEDULED', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'ACTIVE', 'UNDER_MAINTENANCE', 'OUT_OF_SERVICE', 'RETIRED'];

function VisitActions({ visit }) {
  if (['COMPLETED', 'CANCELLED'].includes(visit.status)) return null;
  return <div className="space-y-3 mt-3 print:hidden">
    {visit.status !== 'IN_PROGRESS' && <form action={startServiceVisit.bind(null, visit.id)}><button className="px-3 py-1.5 rounded bg-blue-600 text-white text-xs">Start visit</button></form>}
    <details className="text-sm"><summary className="cursor-pointer text-accent">Record visit report</summary>
      <form action={completeServiceVisit} className="space-y-2 mt-3">
        <input type="hidden" name="visitId" value={visit.id} />
        {['workPerformed', 'observations', 'recommendations', 'technicianNotes', 'partsUsed'].map((name, i) => <label key={name} className="block text-xs text-admin-text">{['Work performed', 'Observations', 'Recommendations', 'Technician notes', 'Parts used'][i]}<textarea name={name} required={name === 'workPerformed'} className="block w-full bg-admin-bg border border-admin-border rounded-md p-2 text-admin-heading" /></label>)}
        <button className="px-3 py-1.5 rounded bg-emerald-700 text-white text-xs">Complete visit</button>
      </form>
    </details>
  </div>;
}

export default async function StaffSection({ params, searchParams }) {
  const { section } = await params;
  const input = await searchParams;
  const q = String(input?.q || '').trim().slice(0, 100);
  const status = filterStatuses.includes(input?.status) ? input.status : '';
  const day = /^\d{4}-\d{2}-\d{2}$/.test(input?.from || '') && !Number.isNaN(Date.parse(input.from)) ? input.from : '';
  const page = Math.min(100000, Math.max(1, Math.floor(Number(input?.page) || 1)));
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;
  if (section === 'schedule') {
    const { range, events } = await loadSchedule(input?.month, userId);
    return <div className="space-y-5"><h2 className="text-2xl font-semibold">My Schedule</h2>
      <BusinessCalendar range={range} events={events} base="/staff/schedule" />
    </div>;
  }
  if (section === 'checklists') {
    const orders = await db.workOrder.findMany({ where: { assignedToId: userId }, select: { id: true, workOrderNumber: true } });
    const steps = await db.workChecklistItem.findMany({ where: { workOrderId: { in: orders.map(o => o.id) } }, orderBy: [{ completedAt: 'asc' }, { dueAt: 'asc' }] });
    return <div className="space-y-4"><h2 className="text-2xl font-semibold">Service Checklists</h2>
      {steps.length ? steps.map(s => <Panel key={s.id} title={s.title}>
        <Link className="text-accent" href={`/staff/records/work-orders/${s.workOrderId}`}>{orders.find(o => o.id === s.workOrderId)?.workOrderNumber}</Link>
        <p>{s.priority} · Due {date(s.dueAt)} · {s.completedAt ? 'Complete' : 'Pending'}</p>
        {!s.completedAt && <BusinessForm operation="complete-checklist" id={s.id} label="Mark step complete" />}
      </Panel>) : <p>No checklist steps assigned.</p>}
    </div>;
  }
  if (section === 'documents') {
    const docs = await db.workspaceDocument.findMany({ where: { assignedToId: userId }, orderBy: { createdAt: 'desc' } });
    return <div className="space-y-4"><h2 className="text-2xl font-semibold">Assigned Documents</h2>
      {docs.length ? docs.map(d => <Panel key={d.id} title={d.title}><p>{d.category}</p>
        <a className="text-accent underline" href={d.url} target="_blank" rel="noreferrer">Open document</a>
        {d.workOrderId && <p><Link className="text-accent" href={`/staff/records/work-orders/${d.workOrderId}`}>Work order</Link></p>}
      </Panel>) : <p>No documents assigned.</p>}
    </div>;
  }
  if (section === 'calibration') {
    const equipment = await db.equipment.findMany({ where: { OR: [{ serviceVisits: { some: { technicianId: userId } } }, { serviceReports: { some: { technicianId: userId } } }] }, select: { id: true, type: true, serialNumber: true } });
    const records = await db.calibrationRecord.findMany({ where: { equipmentId: { in: equipment.map(e => e.id) } }, orderBy: { dueAt: 'asc' } });
    return <div className="space-y-4"><h2 className="text-2xl font-semibold">Calibration Records</h2>
      {records.length ? records.map(r => <Panel key={r.id} title={equipment.find(e => e.id === r.equipmentId)?.type || 'Equipment'}>
        <p>Calibrated {date(r.performedAt)} · Next due {date(r.dueAt)}</p><p>{r.notes}</p>
        {r.certificateUrl && <a className="text-accent underline" href={r.certificateUrl} target="_blank" rel="noreferrer">Certificate</a>}
      </Panel>) : <p>No calibration records for assigned equipment.</p>}
    </div>;
  }
  if (section === 'reports') {
    const report = await managementReport(input?.month, userId);
    return <div className="space-y-5"><h2 className="text-2xl font-semibold">My Work Reports</h2>
      <form className="flex gap-2 print:hidden"><input type="month" name="month" defaultValue={report.month} className={field} /><button className="rounded bg-blue-600 px-3">Run report</button></form>
      <ReportTable title={`Personal report - ${report.month}`} columns={['Metric', 'Value']} rows={report.rows} filename={`staff-report-${report.month}`} />
    </div>;
  }
  const byText = (...keys) => q ? { OR: keys.map(key => ({ [key]: contains(q) })) } : {};
  const byStatus = status ? { status } : {};
  const configs = {
    inquiries: { title: 'Inquiries & Customer Requests', model: 'inquiry', where: { AND: [{ OR: [{ assignedToId: userId }, { assignedToId: null, status: 'NEW' }] }, ...(q ? [byText('referenceNumber', 'name', 'company')] : []), ...(status ? [byStatus] : [])] }, orderBy: { updatedAt: 'desc' }, create: '/staff/inquiries/new', map: x => [`${x.referenceNumber} - ${x.name}`, x.status, x.message] },
    'follow-ups': { title: 'Customer Follow-ups', model: 'followUp', where: { userId, ...(q ? { inquiry: { referenceNumber: contains(q) } } : {}), ...byStatus }, include: { inquiry: true }, orderBy: { date: 'asc' }, map: x => [x.inquiry.referenceNumber, `${date(x.date)} - ${x.status}`, x.note] },
    quotations: { title: 'My Quotations', model: 'quotation', where: { createdBy: userId, ...byText('quotationNumber', 'customerName'), ...byStatus }, orderBy: { createdAt: 'desc' }, create: '/staff/quotations/new', map: x => [`${x.quotationNumber} - ${x.customerName}`, `${x.status} - ${money(x.grandTotal)}`, x.scopeOfWork] },
    'work-orders': { title: 'My Work Orders', model: 'workOrder', where: { assignedToId: userId, ...byText('workOrderNumber', 'service'), ...byStatus }, include: { customer: true }, orderBy: { updatedAt: 'desc' }, map: x => [x.workOrderNumber, `${x.status} - ${x.customer.companyName}`, x.description || x.service] },
    'service-visits': { title: 'My Service Visits', model: 'serviceVisit', where: { technicianId: userId, ...(q ? { customer: { companyName: contains(q) } } : {}), ...byStatus }, include: { customer: true }, orderBy: { date: 'desc' }, map: x => [x.customer.companyName, `${date(x.date)} - ${x.status}`, x.workPerformed] },
    'service-reports': { title: 'My Service Reports', model: 'serviceReport', where: { technicianId: userId, ...byText('reportNumber', 'workPerformed') }, select: { id: true, reportNumber: true, date: true, workPerformed: true, customer: { select: { companyName: true } } }, orderBy: { date: 'desc' }, create: '/staff/service-reports/new', map: x => [x.reportNumber, `${x.customer.companyName} - ${date(x.date)}`, x.workPerformed] },
    equipment: { title: 'Equipment Lookup', model: 'equipment', where: { ...byText('type', 'serialNumber', 'model'), ...byStatus }, include: { customer: true }, orderBy: { type: 'asc' }, map: x => [x.type, `${x.customer.companyName} - ${x.status}`, [x.model, x.serialNumber, x.location].filter(Boolean).join(' - ')] },
    requisitions: { title: 'My Purchase Requisitions', model: 'purchaseRequisition', where: { requestedById: userId, ...byText('prNumber', 'department'), ...byStatus }, include: { items: { include: { item: true } } }, orderBy: { createdAt: 'desc' }, create: '/staff/requisitions/new', map: x => [x.prNumber, `${x.status} - ${money(x.totalEstimated)}`, [x.justification, x.rejectionReason, ...x.items.map(i => `${i.item.name} x ${i.quantity}`)].filter(Boolean).join('\n')] },
    parts: { title: 'Parts Inventory', model: 'erpItem', where: { isActive: true, ...byText('name', 'code') }, include: { warehouseStocks: { include: { warehouse: true } } }, orderBy: { code: 'asc' }, map: x => [`${x.code} - ${x.name}`, x.uom, x.warehouseStocks.map(s => `${s.warehouse.name}: ${Number(s.quantity) - Number(s.reservedQty)} available`).join('\n') || 'No warehouse stock'] },
    notifications: { title: 'My Notifications', model: 'notification', where: { userId, ...byText('title', 'message') }, orderBy: { createdAt: 'desc' }, map: x => [x.title, `${x.read ? 'Read' : 'Unread'} - ${date(x.createdAt)}`, x.message] },
    activity: { title: 'Activity History', model: 'activityLog', where: { userId, ...byText('action', 'entity'), ...(day ? { createdAt: { gte: new Date(day + 'T00:00:00+05:30') } } : {}) }, orderBy: { createdAt: 'desc' }, map: x => [x.action.replaceAll('_', ' '), `${x.entity} - ${date(x.createdAt)}`, x.details] },
  };
  if (section === 'profile') {
    const user = await db.user.findUnique({ where: { id: userId }, select: { name: true, email: true, department: true, designation: true, phone: true } });
    return <div className="max-w-xl space-y-4"><h2 className="text-2xl font-semibold">My Profile</h2><p>{user?.email}</p>
      <WorkspaceForm operation="profile" label="Save profile">
        {['name', 'department', 'designation', 'phone'].map(key => <label key={key} className="block capitalize text-sm">{key}<input name={key} defaultValue={user?.[key] || ''} required={key === 'name'} className={`block w-full ${field}`} /></label>)}
      </WorkspaceForm></div>;
  }
  if (section === 'tasks') {
    const [visits, followUps, orders] = await Promise.all([
      db.serviceVisit.findMany({ where: { technicianId: userId, status: { in: ['SCHEDULED', 'ASSIGNED', 'IN_PROGRESS'] } }, include: { customer: true }, orderBy: { date: 'asc' }, take: 50 }),
      db.followUp.findMany({ where: { userId, status: 'PENDING' }, include: { inquiry: true }, orderBy: { date: 'asc' }, take: 50 }),
      db.workOrder.findMany({ where: { assignedToId: userId, status: { in: ['SCHEDULED', 'ASSIGNED', 'IN_PROGRESS'] } }, orderBy: { scheduledDate: 'asc' }, take: 50 }),
    ]);
    const tasks = [...visits.map(x => [x.id, `Visit - ${x.customer.companyName} - ${date(x.date)}`, '/staff/service-visits']), ...followUps.map(x => [x.id, `Follow-up - ${x.inquiry.referenceNumber} - ${date(x.date)}`, '/staff/follow-ups']), ...orders.map(x => [x.id, x.workOrderNumber, `/staff/records/work-orders/${x.id}`])];
    return <div className="space-y-3"><h2 className="text-2xl font-semibold">Assigned Tasks</h2>{tasks.length ? tasks.map(([id, name, href]) => <p key={id}><Link className="text-accent" href={href}>{name}</Link></p>) : <p>No pending tasks.</p>}</div>;
  }
  const config = configs[section === 'requisition-history' ? 'requisitions' : section];
  if (!config) notFound();
  const size = 20;
  const data = await db[config.model].findMany({ where: config.where, ...(config.include ? { include: config.include } : {}), ...(config.select ? { select: config.select } : {}), orderBy: config.orderBy, skip: (page - 1) * size, take: size + 1 });
  const url = p => {
    const query = new URLSearchParams();
    if (q) query.set('q', q);
    if (status) query.set('status', status);
    if (day) query.set('from', day);
    query.set('page', String(p));
    return `/staff/${section}?${query}`;
  };
  const canStatus = ['inquiries', 'follow-ups', 'quotations', 'work-orders', 'service-visits', 'equipment', 'requisitions', 'requisition-history'].includes(section);
  return <div className="max-w-5xl space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold">{section === 'requisition-history' ? 'Requisition History' : config.title}</h2>{config.create && <Link href={config.create} className="px-4 py-2 rounded bg-blue-600 text-sm">Create new</Link>}</div>
    <form className="flex flex-wrap gap-2 print:hidden"><input name="q" defaultValue={q} placeholder="Search records" className={field} />
      {canStatus && <select name="status" defaultValue={status} className={field}><option value="">All statuses</option>{filterStatuses.map(s => <option key={s}>{s}</option>)}</select>}
      {section === 'activity' && <input name="from" type="date" defaultValue={day} className={field} />}
      <button className="rounded bg-blue-600 px-4 py-2">Filter</button><Link href={`/staff/${section}`} className="px-3 py-2">Clear</Link>
    </form>
    {data.length === 0 && <p className="p-6 rounded-lg border border-admin-border text-white/60">No records found.</p>}
    {data.slice(0, size).map(row => {
      const [title, meta, detail] = config.map(row);
      return <article key={row.id} className="p-4 rounded-lg bg-admin-surface border border-admin-border space-y-2">
        <h3 className="font-semibold">{linked.includes(section) ? <Link className="text-accent" href={`/staff/records/${section}/${row.id}`}>{title}</Link> : title}</h3>
        <p className="text-xs text-white/65">{meta}</p>
        {detail && <details className="text-sm"><summary className="cursor-pointer text-accent">Details</summary><p className="whitespace-pre-wrap mt-2">{detail}</p></details>}
        {section === 'service-visits' && <VisitActions visit={row} />}
        {section === 'follow-ups' && row.status === 'PENDING' && <WorkspaceForm operation="complete-follow-up" id={row.id} label="Mark complete" />}
        {section === 'notifications' && !row.read && <WorkspaceForm operation="read-notification" id={row.id} label="Mark as read" />}
        {section === 'notifications' && row.entityId && ['INQUIRY', 'QUOTATION', 'WORK_ORDER', 'SERVICE_REPORT'].includes(row.entityType) &&
          <Link className="text-sm text-accent" href={`/staff/records/${({ INQUIRY: 'inquiries', QUOTATION: 'quotations', WORK_ORDER: 'work-orders', SERVICE_REPORT: 'service-reports' })[row.entityType]}/${row.entityId}`}>Open related record</Link>}
      </article>;
    })}
    <div className="flex justify-between">{page > 1 ? <Link href={url(page - 1)} className="text-accent">Previous</Link> : <span />}<span>Page {page}</span>{data.length > size ? <Link href={url(page + 1)} className="text-accent">Next</Link> : <span />}</div>
  </div>;
}
