import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { db } from '@/lib/db';
import WorkspaceForm from '@/components/staff/WorkspaceForm';
import PrintButton from '@/components/staff/PrintButton';
import QuotationLines from '@/components/staff/QuotationLines';
import StatusTimeline from '@/components/workspace/StatusTimeline';

const field = 'block w-full rounded border border-admin-border bg-admin-bg p-2 text-white';
const statuses = ['NEW', 'CONTACTED', 'REQUIREMENT_VERIFIED', 'QUOTATION', 'NEGOTIATION', 'WON', 'LOST', 'CLOSED'];
function TextField({ name, label, value = '', multiline = false, type = 'text', required = true }) {
  return <label className="block text-sm text-white/75">{label}
    {multiline ? <textarea name={name} defaultValue={value || ''} required={required} className={field} rows={3} /> :
      <input name={name} type={type} defaultValue={value || ''} required={required} className={field} />}
  </label>;
}
function StatusField({ values, value }) {
  return <label className="block text-sm text-white/75">Status<select name="status" defaultValue={value} className={field}>{values.map(s => <option key={s}>{s}</option>)}</select></label>;
}
function Panel({ title, children }) {
  return <section className="rounded-lg border border-admin-border bg-admin-surface p-5 space-y-3"><h3 className="font-semibold">{title}</h3>{children}</section>;
}
export default async function StaffRecord({ params }) {
  const { kind, id } = await params;
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;
  let title, content;
  let timeline = null;
  if (kind === 'inquiries') {
    const x = await db.inquiry.findFirst({ where: { id, assignedToId: userId }, include: { notes: { orderBy: { createdAt: 'desc' } }, followUps: { orderBy: { date: 'asc' } } } });
    if (!x) notFound();
    timeline = await db.activityLog.findMany({ where: { entity: 'INQUIRY', entityId: id }, orderBy: { createdAt: 'desc' }, take: 50 });
    title = `${x.referenceNumber} - ${x.name}`;
    content = <>
      <Panel title="Inquiry"><p>{x.company} · {x.email} {x.phone}</p><p className="whitespace-pre-wrap">{x.message}</p>
        <WorkspaceForm operation="inquiry-status" id={id} label="Update status"><StatusField values={statuses} value={x.status} /></WorkspaceForm>
      </Panel>
      <Panel title="Internal notes">{x.notes.map(n => <p key={n.id} className="text-sm text-white/70">{n.note}</p>)}
        <WorkspaceForm operation="inquiry-note" id={id} label="Add note"><TextField name="note" label="Note" multiline /></WorkspaceForm>
      </Panel>
      <Panel title="Follow-ups">{x.followUps.map(f => <p key={f.id} className="text-sm text-white/70">{f.date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })} · {f.status} · {f.note}</p>)}
        <WorkspaceForm operation="follow-up" id={id} label="Schedule follow-up"><TextField name="date" label="Date" type="date" /><TextField name="time" label="Time" type="time" required={false} /><TextField name="note" label="Follow-up note" multiline /></WorkspaceForm>
      </Panel>
    </>;
  } else if (kind === 'work-orders') {
    const x = await db.workOrder.findFirst({ where: { id, assignedToId: userId }, include: { customer: true } });
    if (!x) notFound();
    title = x.workOrderNumber;
    const logs = await db.activityLog.findMany({ where: { entity: 'WORK_ORDER', entityId: id, action: 'WORK_ORDER_PROGRESS' }, orderBy: { createdAt: 'desc' }, take: 50 });
    timeline = logs;
    content = <><Panel title="Work order"><p>{x.customer.companyName} · {x.status}</p><p>{x.description || x.service}</p>
      {!['COMPLETED', 'CLOSED'].includes(x.status) && <WorkspaceForm operation="order-progress" id={id} label="Record progress">
        <StatusField values={['SCHEDULED', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED']} value={x.status} /><TextField name="note" label="Progress, completion or delay notes" multiline />
      </WorkspaceForm>}
      </Panel>
      <Panel title="Create service report"><WorkspaceForm operation="service-report" id={id} label="Save report">
        <TextField name="workPerformed" label="Work performed" multiline /><TextField name="observations" label="Observations" multiline required={false} />
        <TextField name="issues" label="Issues" multiline required={false} /><TextField name="recommendations" label="Recommendations" multiline required={false} />
        <TextField name="photos" label="Attachment URLs, one per line" multiline required={false} />
        <label className="block text-sm">Upload photos or documents, up to 700 KB total
          <input type="file" name="attachments" multiple accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx" className="block w-full" />
        </label>
      </WorkspaceForm></Panel>
    </>;
  } else if (kind === 'quotations') {
    const x = await db.quotation.findFirst({ where: { id, createdBy: userId }, include: { items: true } });
    if (!x) notFound();
    timeline = await db.activityLog.findMany({ where: { entity: 'QUOTATION', entityId: id }, orderBy: { createdAt: 'desc' }, take: 50 });
    title = x.quotationNumber;
    content = <Panel title={x.customerName}><p>{x.status} · INR {x.grandTotal.toLocaleString('en-IN')}</p><p>{x.scopeOfWork}</p>
      {x.items.map(i => <p key={i.id}>{i.description} · {i.quantity} × {i.unitPrice}</p>)}
      {['DRAFT', 'RETURNED_FOR_REVISION'].includes(x.status) && <><WorkspaceForm operation="edit-quotation" id={id} label="Save draft">
        <TextField name="service" label="Service" value={x.service} /><TextField name="scopeOfWork" label="Scope of work" value={x.scopeOfWork} multiline />
        <TextField name="termsConditions" label="Terms" value={x.termsConditions} multiline required={false} />
        <QuotationLines initial={x.items.map(({ description, quantity, unitPrice }) => ({ description, quantity, unitPrice }))} taxRate={x.taxRate} discount={x.discount} />
      </WorkspaceForm>{x.status === 'DRAFT' && <WorkspaceForm operation="submit-quotation" id={id} label="Submit for Admin review" />}</>}
    </Panel>;
  } else if (kind === 'equipment') {
    const x = await db.equipment.findUnique({ where: { id }, include: {
      customer: true, serviceVisits: { orderBy: { date: 'desc' }, take: 50 },
      serviceReports: { select: { id: true, date: true, reportNumber: true, workPerformed: true }, orderBy: { date: 'desc' }, take: 50 },
    } });
    if (!x) notFound();
    title = x.type;
    content = <><Panel title="Equipment details"><p>{x.customer.companyName} · {x.status}</p><p>{[x.manufacturer, x.model, x.serialNumber, x.location].filter(Boolean).join(' · ')}</p></Panel>
      <Panel title="Service history">{!x.serviceVisits.length && !x.serviceReports.length && <p>No service history recorded.</p>}
        {x.serviceVisits.map(v => <p key={v.id}>{v.date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })} · Visit · {v.status} · {v.workPerformed}</p>)}
        {x.serviceReports.map(r => <p key={r.id}>{r.date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })} · {r.reportNumber} · {r.workPerformed}</p>)}
      </Panel></>;
  } else if (kind === 'service-reports') {
    const x = await db.serviceReport.findFirst({ where: { id, technicianId: userId }, include: { customer: true } });
    if (!x) notFound();
    title = x.reportNumber;
    let photos = [];
    try { photos = JSON.parse(x.photos || '[]'); } catch { /* Old reports may contain no valid attachments. */ }
    content = <Panel title={x.customer.companyName}><p>{x.date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
      {Object.entries({ 'Work performed': x.workPerformed, Observations: x.observations, Issues: x.issues, Recommendations: x.recommendations }).map(([label, value]) => value && <div key={label}><h4 className="font-medium">{label}</h4><p className="whitespace-pre-wrap">{value}</p></div>)}
      {Array.isArray(photos) && photos.filter(p => typeof p === 'string' && /^(https?:\/\/|data:(image\/|application\/))/i.test(p)).map((p, i) => <p key={i}>
        {p.startsWith('data:') ? <a href={p} download={`attachment-${i + 1}.${p.startsWith('data:application/pdf') ? 'pdf' : p.startsWith('data:image/png') ? 'png' : p.startsWith('data:image/webp') ? 'webp' : p.startsWith('data:image/jpeg') ? 'jpg' : p.startsWith('data:application/msword') ? 'doc' : 'docx'}`} className="text-accent underline">Download attachment {i + 1}</a> :
          <a href={p} className="text-accent underline" target="_blank" rel="noreferrer">Attachment link {i + 1}</a>}
      </p>)}
    </Panel>;
  } else notFound();
  return <div className="max-w-4xl space-y-5">
    <div className="flex items-center justify-between gap-3"><Link href={`/staff/${kind}`} className="text-sm text-accent print:hidden">Back to {kind.replaceAll('-', ' ')}</Link><PrintButton /></div>
    <h2 className="text-2xl font-semibold">{title}</h2>{content}{timeline && <StatusTimeline entries={timeline} />}
  </div>;
}
