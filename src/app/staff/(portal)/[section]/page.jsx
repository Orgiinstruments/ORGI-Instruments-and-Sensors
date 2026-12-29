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
import ChangePasswordForm from '@/components/auth/ChangePasswordForm';
import { loadSchedule } from '@/lib/workspace/schedule';
import { managementReport } from '@/lib/workspace/reports';
import { ArrowUpRight, Plus, Search, ChevronLeft, ChevronRight, Inbox, CheckCircle2, FileText, ExternalLink } from 'lucide-react';

const date = value => value ? new Date(value).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }) : '-';
const money = value => `INR ${Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
const contains = value => ({ contains: value, mode: 'insensitive' });
const field = 'rounded-md border border-admin-border bg-admin-bg px-3 py-2 text-sm text-admin-heading placeholder:text-admin-muted focus:outline-none focus:border-accent transition-colors';
const linked = ['inquiries', 'work-orders', 'quotations', 'service-reports', 'equipment'];
const filterStatuses = ['NEW', 'CONTACTED', 'REQUIREMENT_VERIFIED', 'QUOTATION', 'NEGOTIATION', 'WON', 'LOST', 'CLOSED', 'DRAFT', 'PENDING', 'PENDING_APPROVAL', 'APPROVED_DRAFT', 'RETURNED_FOR_REVISION', 'APPROVED', 'REJECTED', 'SCHEDULED', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'ACTIVE', 'UNDER_MAINTENANCE', 'OUT_OF_SERVICE', 'RETIRED'];

function getStatusBadgeClass(text = '') {
  const s = String(text).toUpperCase();
  if (/COMPLETED|APPROVED|WON|ACTIVE|READ/.test(s)) return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
  if (/REJECTED|CANCELLED|LOST|OVERDUE|OUT_OF_SERVICE/.test(s)) return 'bg-red-500/15 text-red-300 border-red-500/30';
  if (/IN_PROGRESS|SCHEDULED|ASSIGNED|CONTACTED|QUOTATION|UNREAD/.test(s)) return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
  if (/NEW|PENDING|DRAFT|RETURNED|NEGOTIATION|UNDER_MAINTENANCE/.test(s)) return 'bg-accent/15 text-accent border-accent/30';
  return 'bg-admin-elevated text-admin-text border-admin-border';
}

function PageHeader({ eyebrow = 'Staff Workspace', title, subtitle, action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-admin-border">
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-accent" />
          <span className="text-[10px] font-heading uppercase tracking-[0.22em] text-accent">{eyebrow}</span>
        </div>
        <h2 className="text-2xl font-heading font-bold text-admin-heading">{title}</h2>
        {subtitle && <p className="text-xs text-admin-muted mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="p-12 rounded-md border border-admin-border bg-admin-surface text-center">
      <Inbox size={26} className="text-admin-muted mx-auto mb-2.5 opacity-50" />
      <p className="text-sm text-admin-muted">{message}</p>
    </div>
  );
}

function VisitActions({ visit }) {
  if (['COMPLETED', 'CANCELLED'].includes(visit.status)) return null;
  return (
    <div className="space-y-3 mt-3 pt-3 border-t border-admin-border/60 print:hidden">
      {visit.status !== 'IN_PROGRESS' && (
        <form action={startServiceVisit.bind(null, visit.id)}>
          <button className="px-3.5 py-1.5 rounded-md bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors">
            Start Visit
          </button>
        </form>
      )}
      <details className="text-sm">
        <summary className="cursor-pointer text-xs font-heading uppercase tracking-wider text-accent hover:underline">
          Record visit report
        </summary>
        <form action={completeServiceVisit} className="space-y-3 mt-3 p-4 rounded-md bg-admin-bg border border-admin-border">
          <input type="hidden" name="visitId" value={visit.id} />
          {['workPerformed', 'observations', 'recommendations', 'technicianNotes', 'partsUsed'].map((name, i) => (
            <label key={name} className="block space-y-1">
              <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">
                {['Work performed', 'Observations', 'Recommendations', 'Technician notes', 'Parts used'][i]}
              </span>
              <textarea name={name} required={name === 'workPerformed'} className={`block w-full ${field}`} rows={2} />
            </label>
          ))}
          <button className="px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors">
            Complete Visit
          </button>
        </form>
      </details>
    </div>
  );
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
    return (
      <div className="max-w-6xl space-y-5 pb-8">
        <PageHeader eyebrow="Planning" title="My Schedule" subtitle="View your visits, follow-ups, work orders, and checklists by month or agenda." />
        <BusinessCalendar range={range} events={events} base="/staff/schedule" />
      </div>
    );
  }

  if (section === 'checklists') {
    const orders = await db.workOrder.findMany({ where: { assignedToId: userId }, select: { id: true, workOrderNumber: true } });
    const steps = orders.length
      ? await db.workChecklistItem.findMany({ where: { workOrderId: { in: orders.map(o => o.id) } }, orderBy: [{ completedAt: 'asc' }, { dueAt: 'asc' }] })
      : [];
    return (
      <div className="max-w-5xl space-y-5 pb-8">
        <PageHeader eyebrow="Planning" title="Service Checklists" subtitle={`${steps.filter(s => !s.completedAt).length} pending step(s) across your work orders.`} />
        {steps.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {steps.map(s => (
              <Panel key={s.id} title={s.title}>
                <div className="flex items-center justify-between gap-2">
                  <Link className="text-accent hover:underline font-medium inline-flex items-center gap-1" href={`/staff/records/work-orders/${s.workOrderId}`}>
                    {orders.find(o => o.id === s.workOrderId)?.workOrderNumber}
                    <ArrowUpRight size={13} />
                  </Link>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${s.completedAt ? getStatusBadgeClass('COMPLETED') : getStatusBadgeClass('PENDING')}`}>
                    {s.completedAt ? 'Complete' : 'Pending'}
                  </span>
                </div>
                <p className="text-xs text-admin-muted">Priority: {s.priority} · Due: {date(s.dueAt)}</p>
                {!s.completedAt && <BusinessForm operation="complete-checklist" id={s.id} label="Mark step complete" />}
              </Panel>
            ))}
          </div>
        ) : <EmptyState message="No checklist steps assigned." />}
      </div>
    );
  }

  if (section === 'documents') {
    const docs = await db.workspaceDocument.findMany({ where: { assignedToId: userId }, orderBy: { createdAt: 'desc' } });
    return (
      <div className="max-w-5xl space-y-5 pb-8">
        <PageHeader eyebrow="Records" title="Assigned Documents" subtitle="Technical procedures, certificates, and work-order documents assigned to you." />
        {docs.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {docs.map(d => (
              <Panel key={d.id} title={d.title}>
                <p className="text-xs text-admin-muted uppercase tracking-wider">{d.category}</p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <a className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline" href={d.url} target="_blank" rel="noreferrer">
                    <FileText size={13} /> Open Document <ExternalLink size={11} />
                  </a>
                  {d.workOrderId && (
                    <Link className="inline-flex items-center gap-1 text-xs text-admin-heading hover:text-accent" href={`/staff/records/work-orders/${d.workOrderId}`}>
                      Work Order <ArrowUpRight size={12} />
                    </Link>
                  )}
                </div>
              </Panel>
            ))}
          </div>
        ) : <EmptyState message="No documents assigned." />}
      </div>
    );
  }

  if (section === 'calibration') {
    const equipment = await db.equipment.findMany({
      where: { OR: [{ serviceVisits: { some: { technicianId: userId } } }, { serviceReports: { some: { technicianId: userId } } }] },
      select: { id: true, type: true, serialNumber: true },
    });
    const records = equipment.length
      ? await db.calibrationRecord.findMany({ where: { equipmentId: { in: equipment.map(e => e.id) } }, orderBy: { dueAt: 'asc' } })
      : [];
    return (
      <div className="max-w-5xl space-y-5 pb-8">
        <PageHeader eyebrow="Records" title="Calibration Records" subtitle="Calibration history and upcoming due dates for your assigned equipment." />
        {records.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {records.map(r => (
              <Panel key={r.id} title={equipment.find(e => e.id === r.equipmentId)?.type || 'Equipment'}>
                <p className="text-xs text-admin-muted">Calibrated {date(r.performedAt)} · Next due <span className="text-accent font-medium">{date(r.dueAt)}</span></p>
                {r.notes && <p className="text-sm text-admin-text">{r.notes}</p>}
                {r.certificateUrl && (
                  <a className="inline-flex items-center gap-1 text-xs text-accent hover:underline" href={r.certificateUrl} target="_blank" rel="noreferrer">
                    View Certificate <ExternalLink size={11} />
                  </a>
                )}
              </Panel>
            ))}
          </div>
        ) : <EmptyState message="No calibration records for assigned equipment." />}
      </div>
    );
  }

  if (section === 'reports') {
    const report = await managementReport(input?.month, userId);
    return (
      <div className="max-w-5xl space-y-5 pb-8">
        <PageHeader eyebrow="Analytics" title="My Work Reports" subtitle={`Monthly activity summary for ${report.month}.`} />
        <form className="p-4 rounded-md bg-admin-surface border border-admin-border flex flex-wrap items-center gap-2 print:hidden">
          <input type="month" name="month" defaultValue={report.month} className={field} />
          <button className="rounded-md bg-accent hover:bg-accent-hover text-white text-xs font-semibold uppercase tracking-wider px-4 py-2.5 transition-colors">
            Run Report
          </button>
        </form>
        <ReportTable title={`Personal report - ${report.month}`} columns={['Metric', 'Value']} rows={report.rows} filename={`staff-report-${report.month}`} />
      </div>
    );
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
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true, role: true, department: true, designation: true, phone: true, emailVerified: true, createdAt: true },
    });
    const initials = (user?.name || user?.email || 'S')
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    return (
      <div className="max-w-4xl space-y-6 pb-8">
        <PageHeader eyebrow="My Account" title="My Profile" subtitle="Manage your personal information, contact details, and account security." />

        {/* Profile Overview Banner */}
        <div className="p-6 rounded-md bg-admin-surface border border-admin-border flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-full bg-accent/15 border border-accent/40 flex items-center justify-center text-accent font-heading font-bold text-lg shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-heading font-semibold text-admin-heading truncate">
                  {user?.name || 'Staff Member'}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border bg-accent/15 text-accent border-accent/30">
                  {user?.role || 'STAFF'}
                </span>
                {user?.emailVerified && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border bg-emerald-500/15 text-emerald-300 border-emerald-500/30">
                    Verified
                  </span>
                )}
              </div>
              <p className="text-xs text-admin-muted truncate mt-1">{user?.email}</p>
              <p className="text-xs text-admin-text mt-1">
                {[user?.designation, user?.department].filter(Boolean).join(' · ') || 'ORGI Instruments & Sensors Team'}
              </p>
            </div>
          </div>
          {user?.createdAt && (
            <div className="text-left sm:text-right shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-admin-border/60">
              <p className="text-[10px] font-heading uppercase tracking-wider text-admin-muted">Member Since</p>
              <p className="text-xs text-admin-heading font-medium mt-0.5">
                {date(user.createdAt)}
              </p>
            </div>
          )}
        </div>

        {/* Profile Form + Account Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Panel title="Personal & Work Details">
              <WorkspaceForm operation="profile" label="Save profile">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    ['name', 'Full Name', true],
                    ['phone', 'Phone Number', false],
                    ['department', 'Department', false],
                    ['designation', 'Designation', false],
                  ].map(([key, label, isRequired]) => (
                    <label key={key} className="block space-y-1">
                      <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">{label}</span>
                      <input
                        name={key}
                        defaultValue={user?.[key] || ''}
                        required={isRequired}
                        placeholder={`Enter ${label.toLowerCase()}`}
                        className={`block w-full ${field}`}
                      />
                    </label>
                  ))}
                </div>
              </WorkspaceForm>
            </Panel>

            <Panel title="Change Password">
              <ChangePasswordForm />
            </Panel>
          </div>

          <div className="space-y-4">
            <Panel title="Account & Security">
              <div className="flex flex-col gap-2">
                <Link
                  href="/auth/forgot-password"
                  className="flex items-center justify-between px-3 py-2.5 rounded-md bg-admin-bg border border-admin-border text-xs text-admin-heading hover:border-accent/60 hover:text-accent transition-colors"
                >
                  <span>Change / Reset Password</span>
                  <ArrowUpRight size={13} className="text-admin-muted" />
                </Link>
                <Link
                  href="/staff/activity"
                  className="flex items-center justify-between px-3 py-2.5 rounded-md bg-admin-bg border border-admin-border text-xs text-admin-heading hover:border-accent/60 hover:text-accent transition-colors"
                >
                  <span>View Activity History</span>
                  <ArrowUpRight size={13} className="text-admin-muted" />
                </Link>
                <Link
                  href="/staff/notifications"
                  className="flex items-center justify-between px-3 py-2.5 rounded-md bg-admin-bg border border-admin-border text-xs text-admin-heading hover:border-accent/60 hover:text-accent transition-colors"
                >
                  <span>My Notifications</span>
                  <ArrowUpRight size={13} className="text-admin-muted" />
                </Link>
                <Link
                  href="/auth/delete-account"
                  className="flex items-center justify-between px-3 py-2.5 rounded-md bg-red-500/10 border border-red-500/30 text-xs text-red-300 hover:bg-red-500/20 transition-colors mt-1"
                >
                  <span>Delete Account</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            </Panel>
          </div>
        </div>
      </div>
    );
  }

  if (section === 'tasks') {
    const [visits, followUps, orders] = await Promise.all([
      db.serviceVisit.findMany({ where: { technicianId: userId, status: { in: ['SCHEDULED', 'ASSIGNED', 'IN_PROGRESS'] } }, include: { customer: true }, orderBy: { date: 'asc' }, take: 50 }),
      db.followUp.findMany({ where: { userId, status: 'PENDING' }, include: { inquiry: true }, orderBy: { date: 'asc' }, take: 50 }),
      db.workOrder.findMany({ where: { assignedToId: userId, status: { in: ['SCHEDULED', 'ASSIGNED', 'IN_PROGRESS'] } }, orderBy: { scheduledDate: 'asc' }, take: 50 }),
    ]);
    const tasks = [
      ...visits.map(x => [x.id, 'Visit', `${x.customer.companyName} · ${date(x.date)}`, '/staff/service-visits']),
      ...followUps.map(x => [x.id, 'Follow-up', `${x.inquiry.referenceNumber} · ${date(x.date)}`, '/staff/follow-ups']),
      ...orders.map(x => [x.id, 'Work Order', x.workOrderNumber, `/staff/records/work-orders/${x.id}`]),
    ];
    return (
      <div className="max-w-5xl space-y-5 pb-8">
        <PageHeader eyebrow="Communication" title="Assigned Tasks" subtitle={`${tasks.length} active task(s) assigned to you.`} />
        {tasks.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {tasks.map(([id, kind, name, href]) => (
              <Link
                key={id}
                href={href}
                className="p-4 rounded-md bg-admin-surface border border-admin-border hover:border-accent/60 transition-colors flex items-center justify-between gap-3 group"
              >
                <div className="min-w-0">
                  <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border mb-1.5 ${getStatusBadgeClass(kind === 'Visit' ? 'SCHEDULED' : 'PENDING')}`}>
                    {kind}
                  </span>
                  <p className="text-sm font-medium text-admin-heading truncate group-hover:text-accent transition-colors">{name}</p>
                </div>
                <ArrowUpRight size={15} className="text-admin-muted group-hover:text-accent shrink-0" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-12 rounded-md border border-admin-border bg-admin-surface text-center">
            <CheckCircle2 size={26} className="text-emerald-400 mx-auto mb-2 opacity-70" />
            <p className="text-sm text-admin-muted">No pending tasks. You&apos;re all caught up!</p>
          </div>
        )}
      </div>
    );
  }

  const config = configs[section === 'requisition-history' ? 'requisitions' : section];
  if (!config) notFound();
  const size = 20;
  const data = await db[config.model].findMany({
    where: config.where,
    ...(config.include ? { include: config.include } : {}),
    ...(config.select ? { select: config.select } : {}),
    orderBy: config.orderBy,
    skip: (page - 1) * size,
    take: size + 1,
  });

  const url = p => {
    const query = new URLSearchParams();
    if (q) query.set('q', q);
    if (status) query.set('status', status);
    if (day) query.set('from', day);
    query.set('page', String(p));
    return `/staff/${section}?${query}`;
  };
  const canStatus = ['inquiries', 'follow-ups', 'quotations', 'work-orders', 'service-visits', 'equipment', 'requisitions', 'requisition-history'].includes(section);
  const displayRows = data.slice(0, size);

  return (
    <div className="max-w-5xl space-y-5 pb-8">
      <PageHeader
        title={section === 'requisition-history' ? 'Requisition History' : config.title}
        subtitle={`Showing ${displayRows.length} record${displayRows.length === 1 ? '' : 's'} on page ${page}.`}
        action={config.create && (
          <Link
            href={config.create}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-accent hover:bg-accent-hover text-white text-xs font-heading font-semibold uppercase tracking-wider transition-colors"
          >
            <Plus size={14} /> Create New
          </Link>
        )}
      />

      {/* Search & Filter Toolbar */}
      <form className="p-4 rounded-md bg-admin-surface border border-admin-border flex flex-wrap items-center gap-2.5 print:hidden">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-admin-muted pointer-events-none" />
          <input name="q" defaultValue={q} placeholder="Search records..." className={`w-full pl-9 ${field}`} />
        </div>
        {canStatus && (
          <select name="status" defaultValue={status} className={field}>
            <option value="">All statuses</option>
            {filterStatuses.map(s => <option key={s}>{s}</option>)}
          </select>
        )}
        {section === 'activity' && <input name="from" type="date" defaultValue={day} className={field} />}
        <button className="rounded-md bg-accent hover:bg-accent-hover text-white text-xs font-heading font-semibold uppercase tracking-wider px-4 py-2.5 transition-colors">
          Filter
        </button>
        {(q || status || day) && (
          <Link href={`/staff/${section}`} className="px-3 py-2 text-xs text-admin-muted hover:text-admin-heading transition-colors">
            Clear
          </Link>
        )}
      </form>

      {displayRows.length === 0 ? (
        <EmptyState message="No records found matching your filters." />
      ) : (
        <div className="space-y-3">
          {displayRows.map(row => {
            const [title, meta, detail] = config.map(row);
            const recordHref = linked.includes(section) ? `/staff/records/${section}/${row.id}` : null;
            return (
              <article key={row.id} className="p-5 rounded-md bg-admin-surface border border-admin-border hover:border-admin-muted transition-colors space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm text-admin-heading">
                      {recordHref ? (
                        <Link className="hover:text-accent transition-colors inline-flex items-center gap-1.5" href={recordHref}>
                          {title}
                          <ArrowUpRight size={14} className="text-admin-muted shrink-0" />
                        </Link>
                      ) : title}
                    </h3>
                    <p className="text-xs text-admin-muted mt-1">{meta}</p>
                  </div>
                  {(row.status || (section === 'notifications' && !row.read)) && (
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase border shrink-0 ${getStatusBadgeClass(row.status || 'UNREAD')}`}>
                      {row.status || 'Unread'}
                    </span>
                  )}
                </div>

                {detail && (
                  <details className="text-sm">
                    <summary className="cursor-pointer text-xs font-heading uppercase tracking-wider text-accent hover:underline">
                      View Details
                    </summary>
                    <p className="whitespace-pre-wrap mt-2.5 p-3 rounded-md bg-admin-bg border border-admin-border text-xs text-admin-text leading-relaxed">
                      {detail}
                    </p>
                  </details>
                )}

                {section === 'service-visits' && <VisitActions visit={row} />}
                {section === 'follow-ups' && row.status === 'PENDING' && <WorkspaceForm operation="complete-follow-up" id={row.id} label="Mark complete" />}
                {section === 'notifications' && !row.read && <WorkspaceForm operation="read-notification" id={row.id} label="Mark as read" />}
                {section === 'notifications' && row.entityId && ['INQUIRY', 'QUOTATION', 'WORK_ORDER', 'SERVICE_REPORT'].includes(row.entityType) && (
                  <Link className="inline-flex items-center gap-1 text-xs text-accent hover:underline" href={`/staff/records/${({ INQUIRY: 'inquiries', QUOTATION: 'quotations', WORK_ORDER: 'work-orders', SERVICE_REPORT: 'service-reports' })[row.entityType]}/${row.entityId}`}>
                    Open related record <ArrowUpRight size={12} />
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination Bar */}
      <div className="flex items-center justify-between pt-3 border-t border-admin-border text-xs">
        {page > 1 ? (
          <Link href={url(page - 1)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-admin-border bg-admin-surface text-admin-heading hover:border-accent/60 hover:text-accent transition-colors">
            <ChevronLeft size={14} /> Previous
          </Link>
        ) : <span />}
        <span className="text-admin-muted font-heading uppercase tracking-wider">Page {page}</span>
        {data.length > size ? (
          <Link href={url(page + 1)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-admin-border bg-admin-surface text-admin-heading hover:border-accent/60 hover:text-accent transition-colors">
            Next <ChevronRight size={14} />
          </Link>
        ) : <span />}
      </div>
    </div>
  );
}
