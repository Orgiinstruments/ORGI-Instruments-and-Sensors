import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { db } from '@/lib/db';
import WorkspaceForm from '@/components/staff/WorkspaceForm';
import PrintButton from '@/components/staff/PrintButton';
import QuotationLines from '@/components/staff/QuotationLines';
import StatusTimeline from '@/components/workspace/StatusTimeline';
import { ArrowLeft } from 'lucide-react';

const field = 'block w-full rounded-md border border-admin-border bg-admin-bg px-3 py-2 text-sm text-admin-heading placeholder:text-admin-muted focus:outline-none focus:border-accent transition-colors';
const statuses = ['NEW', 'CONTACTED', 'REQUIREMENT_VERIFIED', 'QUOTATION', 'NEGOTIATION', 'WON', 'LOST', 'CLOSED'];

function TextField({ name, label, value = '', multiline = false, type = 'text', required = true }) {
  return (
    <label className="block space-y-1">
      <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">{label}</span>
      {multiline
        ? <textarea name={name} defaultValue={value || ''} required={required} className={field} rows={3} />
        : <input name={name} type={type} defaultValue={value || ''} required={required} className={field} />}
    </label>
  );
}

function StatusField({ values, value }) {
  return (
    <label className="block space-y-1">
      <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">Status</span>
      <select name="status" defaultValue={value} className={field}>
        {values.map(s => <option key={s}>{s}</option>)}
      </select>
    </label>
  );
}

function Panel({ title, children }) {
  return (
    <section className="rounded-md border border-admin-border bg-admin-surface overflow-hidden">
      <div className="px-5 py-3 border-b border-admin-border bg-admin-bg/60">
        <h3 className="text-xs font-heading font-bold uppercase tracking-wider text-admin-heading">{title}</h3>
      </div>
      <div className="p-5 space-y-3 text-sm text-admin-text">{children}</div>
    </section>
  );
}

export default async function StaffRecord({ params }) {
  const { kind, id } = await params;
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  let title, content;
  let timeline = null;

  if (kind === 'inquiries') {
    const x = await db.inquiry.findFirst({
      where: {
        id,
        OR: [{ assignedToId: userId }, { assignedToId: null, status: 'NEW' }],
      },
      include: { notes: { orderBy: { createdAt: 'desc' } }, followUps: { orderBy: { date: 'asc' } } },
    });
    if (!x) notFound();
    timeline = await db.activityLog.findMany({ where: { entity: 'INQUIRY', entityId: id }, orderBy: { createdAt: 'desc' }, take: 50 });
    title = `${x.referenceNumber} - ${x.name}`;
    content = (
      <>
        <Panel title="Inquiry Details">
          <p className="text-xs text-admin-muted">{x.company || 'Individual'} · {x.email} {x.phone ? `· ${x.phone}` : ''}</p>
          <p className="whitespace-pre-wrap text-admin-heading leading-relaxed">{x.message}</p>
          <div className="pt-2 border-t border-admin-border/60">
            <WorkspaceForm operation="inquiry-status" id={id} label="Update status">
              <StatusField values={statuses} value={x.status} />
            </WorkspaceForm>
          </div>
        </Panel>
        <Panel title="Internal Notes">
          {x.notes.length ? x.notes.map(n => (
            <p key={n.id} className="text-xs text-admin-text p-2.5 rounded-md bg-admin-bg border border-admin-border">{n.note}</p>
          )) : <p className="text-xs text-admin-muted">No notes yet.</p>}
          <WorkspaceForm operation="inquiry-note" id={id} label="Add note">
            <TextField name="note" label="Note" multiline />
          </WorkspaceForm>
        </Panel>
        <Panel title="Follow-ups">
          {x.followUps.length ? x.followUps.map(f => (
            <p key={f.id} className="text-xs text-admin-text p-2.5 rounded-md bg-admin-bg border border-admin-border">
              <span className="text-accent font-medium">{f.date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}</span> · {f.status} · {f.note}
            </p>
          )) : <p className="text-xs text-admin-muted">No follow-ups scheduled.</p>}
          <WorkspaceForm operation="follow-up" id={id} label="Schedule follow-up">
            <TextField name="date" label="Date" type="date" />
            <TextField name="time" label="Time" type="time" required={false} />
            <TextField name="note" label="Follow-up note" multiline />
          </WorkspaceForm>
        </Panel>
      </>
    );
  } else if (kind === 'work-orders') {
    const x = await db.workOrder.findFirst({ where: { id, assignedToId: userId }, include: { customer: true } });
    if (!x) notFound();
    title = x.workOrderNumber;
    timeline = await db.activityLog.findMany({ where: { entity: 'WORK_ORDER', entityId: id, action: 'WORK_ORDER_PROGRESS' }, orderBy: { createdAt: 'desc' }, take: 50 });
    content = (
      <>
        <Panel title="Work Order">
          <p className="text-xs text-admin-muted">{x.customer.companyName} · <span className="text-accent font-semibold">{x.status}</span></p>
          <p className="text-admin-heading">{x.description || x.service}</p>
          {!['COMPLETED', 'CLOSED'].includes(x.status) && (
            <div className="pt-2 border-t border-admin-border/60">
              <WorkspaceForm operation="order-progress" id={id} label="Record progress">
                <StatusField values={['SCHEDULED', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED']} value={x.status} />
                <TextField name="note" label="Progress, completion or delay notes" multiline />
              </WorkspaceForm>
            </div>
          )}
        </Panel>
        <Panel title="Create Service Report">
          <WorkspaceForm operation="service-report" id={id} label="Save report">
            <TextField name="workPerformed" label="Work performed" multiline />
            <TextField name="observations" label="Observations" multiline required={false} />
            <TextField name="issues" label="Issues" multiline required={false} />
            <TextField name="recommendations" label="Recommendations" multiline required={false} />
            <TextField name="photos" label="Attachment URLs, one per line" multiline required={false} />
            <label className="block space-y-1">
              <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">Upload photos or documents (up to 700 KB total)</span>
              <input type="file" name="attachments" multiple accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx" className="block w-full text-xs text-admin-text" />
            </label>
          </WorkspaceForm>
        </Panel>
      </>
    );
  } else if (kind === 'quotations') {
    const x = await db.quotation.findFirst({ where: { id, createdBy: userId }, include: { items: true } });
    if (!x) notFound();
    timeline = await db.activityLog.findMany({ where: { entity: 'QUOTATION', entityId: id }, orderBy: { createdAt: 'desc' }, take: 50 });
    title = x.quotationNumber;
    content = (
      <Panel title={x.customerName}>
        <p className="text-xs text-admin-muted">{x.status} · <span className="text-accent font-semibold">INR {x.grandTotal.toLocaleString('en-IN')}</span></p>
        <p className="text-admin-heading">{x.scopeOfWork}</p>
        <div className="divide-y divide-admin-border/60 rounded-md border border-admin-border bg-admin-bg px-3">
          {x.items.map(i => (
            <p key={i.id} className="py-2 text-xs text-admin-text flex justify-between gap-2">
              <span>{i.description}</span>
              <span className="text-admin-muted shrink-0">{i.quantity} × {i.unitPrice}</span>
            </p>
          ))}
        </div>
        {['DRAFT', 'RETURNED_FOR_REVISION'].includes(x.status) && (
          <div className="space-y-4 pt-3 border-t border-admin-border/60">
            <WorkspaceForm operation="edit-quotation" id={id} label="Save draft">
              <TextField name="service" label="Service" value={x.service} />
              <TextField name="scopeOfWork" label="Scope of work" value={x.scopeOfWork} multiline />
              <TextField name="termsConditions" label="Terms" value={x.termsConditions} multiline required={false} />
              <QuotationLines initial={x.items.map(({ description, quantity, unitPrice }) => ({ description, quantity, unitPrice }))} taxRate={x.taxRate} discount={x.discount} />
            </WorkspaceForm>
            {x.status === 'DRAFT' && <WorkspaceForm operation="submit-quotation" id={id} label="Submit for Admin review" />}
          </div>
        )}
      </Panel>
    );
  } else if (kind === 'equipment') {
    const x = await db.equipment.findUnique({
      where: { id },
      include: {
        customer: true,
        serviceVisits: { orderBy: { date: 'desc' }, take: 50 },
        serviceReports: { select: { id: true, date: true, reportNumber: true, workPerformed: true }, orderBy: { date: 'desc' }, take: 50 },
      },
    });
    if (!x) notFound();
    title = x.type;
    content = (
      <>
        <Panel title="Equipment Details">
          <p className="text-xs text-admin-muted">{x.customer.companyName} · <span className="text-accent font-semibold">{x.status}</span></p>
          <p className="text-admin-heading">{[x.manufacturer, x.model, x.serialNumber, x.location].filter(Boolean).join(' · ')}</p>
        </Panel>
        <Panel title="Service History">
          {!x.serviceVisits.length && !x.serviceReports.length && <p className="text-xs text-admin-muted">No service history recorded.</p>}
          {x.serviceVisits.map(v => (
            <p key={v.id} className="text-xs text-admin-text p-2.5 rounded-md bg-admin-bg border border-admin-border">
              <span className="text-accent font-medium">{v.date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}</span> · Visit · {v.status} · {v.workPerformed}
            </p>
          ))}
          {x.serviceReports.map(r => (
            <p key={r.id} className="text-xs text-admin-text p-2.5 rounded-md bg-admin-bg border border-admin-border">
              <span className="text-accent font-medium">{r.date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}</span> · {r.reportNumber} · {r.workPerformed}
            </p>
          ))}
        </Panel>
      </>
    );
  } else if (kind === 'service-reports') {
    const x = await db.serviceReport.findFirst({ where: { id, technicianId: userId }, include: { customer: true } });
    if (!x) notFound();
    title = x.reportNumber;
    let photos = [];
    try { photos = JSON.parse(x.photos || '[]'); } catch { /* Old reports may contain no valid attachments. */ }
    content = (
      <Panel title={x.customer.companyName}>
        <p className="text-xs text-admin-muted">{x.date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
        {Object.entries({ 'Work performed': x.workPerformed, Observations: x.observations, Issues: x.issues, Recommendations: x.recommendations }).map(([label, value]) => value && (
          <div key={label} className="p-3 rounded-md bg-admin-bg border border-admin-border">
            <h4 className="text-[11px] font-heading uppercase tracking-wider text-admin-muted mb-1">{label}</h4>
            <p className="whitespace-pre-wrap text-sm text-admin-heading">{value}</p>
          </div>
        ))}
        {Array.isArray(photos) && photos.filter(p => typeof p === 'string' && /^(https?:\/\/|data:(image\/|application\/))/i.test(p)).map((p, i) => (
          <p key={i}>
            {p.startsWith('data:')
              ? <a href={p} download={`attachment-${i + 1}.${p.startsWith('data:application/pdf') ? 'pdf' : p.startsWith('data:image/png') ? 'png' : p.startsWith('data:image/webp') ? 'webp' : p.startsWith('data:image/jpeg') ? 'jpg' : p.startsWith('data:application/msword') ? 'doc' : 'docx'}`} className="text-xs text-accent underline">Download attachment {i + 1}</a>
              : <a href={p} className="text-xs text-accent underline" target="_blank" rel="noreferrer">Attachment link {i + 1}</a>}
          </p>
        ))}
      </Panel>
    );
  } else {
    notFound();
  }

  return (
    <div className="max-w-4xl space-y-5 pb-8">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Link href={`/staff/${kind}`} className="inline-flex items-center gap-1.5 text-xs text-admin-muted hover:text-accent transition-colors">
          <ArrowLeft size={13} /> Back to {kind.replaceAll('-', ' ')}
        </Link>
        <PrintButton />
      </div>
      <div className="pb-3 border-b border-admin-border">
        <p className="text-[10px] font-heading uppercase tracking-[0.22em] text-accent mb-1">{kind.replaceAll('-', ' ')}</p>
        <h2 className="text-2xl font-heading font-bold text-admin-heading">{title}</h2>
      </div>
      {content}
      {timeline && <StatusTimeline entries={timeline} />}
    </div>
  );
}
