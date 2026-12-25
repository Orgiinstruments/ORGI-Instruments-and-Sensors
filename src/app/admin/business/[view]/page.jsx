import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireOwnerAdmin } from '@/lib/authGuard';
import { db } from '@/lib/db';
import { loadSchedule } from '@/lib/workspace/schedule';
import { managementReport } from '@/lib/workspace/reports';
import BusinessCalendar from '@/components/workspace/BusinessCalendar';
import ReportTable from '@/components/workspace/ReportTable';
import { BusinessForm, Field, SelectField, TextArea, Panel } from '@/components/workspace/BusinessFields';

const views = ['schedule', 'customers', 'documents', 'service-reports', 'calibration', 'inventory', 'suppliers', 'reports', 'approvals'];
const date = x => x ? new Date(x).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }) : '-';
const options = (rows, label) => rows.map(x => [x.id, label(x)]);
const money = x => Number(x || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

export default async function BusinessPage({ params, searchParams }) {
  await requireOwnerAdmin();
  const { view } = await params;
  const input = await searchParams;
  if (!views.includes(view)) notFound();
  let content;
  if (view === 'schedule') {
    const [{ range, events }, staff, orders] = await Promise.all([
      loadSchedule(input?.month),
      db.user.findMany({ where: { role: { in: ['STAFF', 'TECHNICIAN', 'ADMIN'] } }, select: { id: true, name: true, email: true }, orderBy: { name: 'asc' } }),
      db.workOrder.findMany({ where: { status: { notIn: ['COMPLETED', 'CLOSED'] } }, include: { customer: true, assignedTo: { select: { name: true } } }, orderBy: { scheduledDate: 'asc' }, take: 100 }),
    ]);
    const workload = new Map();
    events.forEach(e => { if (e.owner) workload.set(e.owner, (workload.get(e.owner) || 0) + 1); });
    const selectedOrder = orders.find(o => o.id === input?.order);
    content = <>
      <Panel title="Monthly workload">{[...workload].map(([name, count]) => <p key={name}>{name} - {count} scheduled entries</p>)}{!workload.size && <p>No assigned entries this month.</p>}</Panel>
      <BusinessCalendar range={range} events={events} base="/admin/business/schedule" team />
      <Panel title="Assign and plan work"><p className="text-sm">Active work orders, up to 100.</p>
        {orders.map(o => <p key={o.id} className="border-t border-current/15 py-2"><Link className="underline" prefetch={false} href={`?month=${range.month}&order=${o.id}`}>{o.workOrderNumber} - {o.customer.companyName} - {o.assignedTo?.name || 'Unassigned'}</Link></p>)}
        {selectedOrder && <div className="border-t border-current/15 py-3 space-y-3"><h4 className="font-semibold">{selectedOrder.workOrderNumber}</h4>
          <BusinessForm operation="schedule-order" id={selectedOrder.id} label="Save schedule">
            <SelectField name="technician" label="Assigned staff" value={selectedOrder.assignedToId} options={options(staff, x => x.name || x.email)} />
            <Field name="date" label="Scheduled date" type="date" value={selectedOrder.scheduledDate ? new Date(selectedOrder.scheduledDate.getTime() + 330 * 60000).toISOString().slice(0, 10) : ''} />
          </BusinessForm>
          <BusinessForm operation="add-checklist" id={selectedOrder.id} label="Add checklist step">
            <Field name="title" label="Step" /><SelectField name="priority" label="Priority" options={['LOW', 'NORMAL', 'HIGH', 'URGENT'].map(x => [x, x])} />
            <Field name="date" label="Due date" type="date" optional />
          </BusinessForm>
          <Link href={`/admin/work-orders/${selectedOrder.id}`} className="underline">Open work order</Link>
        </div>}
      </Panel>
    </>;
  } else if (view === 'customers') {
    const q = String(input?.q || '').trim().slice(0, 100);
    const page = Math.max(1, Math.min(10000, Math.floor(Number(input?.page) || 1)));
    const customers = await db.customer.findMany({ where: q ? { OR: ['companyName', 'contactPerson', 'email'].map(k => ({ [k]: { contains: q, mode: 'insensitive' } })) } : {}, orderBy: { companyName: 'asc' }, skip: (page - 1) * 30, take: 31 });
    content = <Panel title="Customer directory"><form className="flex gap-2"><input name="q" defaultValue={q} placeholder="Search customers" className="border border-current/25 p-2 rounded" /><button className="bg-blue-600 text-white rounded px-3">Search</button></form>
      {customers.slice(0, 30).map(c => <p key={c.id}><Link className="underline" href={`/admin/business/customers/${c.id}`}>{c.companyName}</Link> - {c.contactPerson}</p>)}
      {!customers.length && <p>No customers found.</p>}
      {page > 1 && <Link className="underline" href={`?q=${encodeURIComponent(q)}&page=${page - 1}`}>Previous</Link>}{customers.length > 30 && <Link className="underline ml-3" href={`?q=${encodeURIComponent(q)}&page=${page + 1}`}>Next</Link>}
    </Panel>;
  } else if (view === 'documents') {
    const [docs, staff, customers, orders, quotes, purchases, invoices, reports] = await Promise.all([
      db.workspaceDocument.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }),
      db.user.findMany({ where: { role: { in: ['STAFF', 'TECHNICIAN', 'ADMIN'] } }, select: { id: true, name: true, email: true } }),
      db.customer.findMany({ select: { id: true, companyName: true }, orderBy: { companyName: 'asc' }, take: 500 }),
      db.workOrder.findMany({ select: { id: true, workOrderNumber: true }, orderBy: { createdAt: 'desc' }, take: 500 }),
      db.quotation.findMany({ select: { id: true, quotationNumber: true, status: true }, orderBy: { createdAt: 'desc' }, take: 50 }),
      db.purchaseOrder.findMany({ select: { id: true, poNumber: true, status: true }, orderBy: { orderDate: 'desc' }, take: 50 }),
      db.invoice.findMany({ select: { id: true, invoiceNumber: true, status: true }, orderBy: { createdAt: 'desc' }, take: 50 }),
      db.serviceReport.findMany({ select: { id: true, reportNumber: true }, orderBy: { date: 'desc' }, take: 50 }),
    ]);
    content = <>
      <Link href="/admin/documents" className="underline">Open Document Vault to upload files</Link>
      <Panel title="Register and assign a document"><BusinessForm operation="add-document" label="Register document">
        <Field name="title" label="Document title" /><Field name="url" label="Document URL" type="url" />
        <SelectField name="category" label="Category" options={['QUOTATION', 'PURCHASE_ORDER', 'INVOICE', 'SERVICE_REPORT', 'CERTIFICATE', 'GENERAL'].map(x => [x, x])} />
        <SelectField name="technician" label="Assigned staff" optional options={options(staff, x => x.name || x.email)} />
        <SelectField name="customerId" label="Customer" optional options={options(customers, x => x.companyName)} />
        <SelectField name="workOrderId" label="Work order" optional options={options(orders, x => x.workOrderNumber)} />
      </BusinessForm></Panel>
      <Panel title="Document library">{docs.map(d => <p key={d.id}><a href={d.url} target="_blank" rel="noreferrer" className="underline">{d.title}</a> - {d.category} - {d.assignedToId ? staff.find(s => s.id === d.assignedToId)?.name || 'Assigned' : 'Unassigned'}</p>)}{!docs.length && <p>No documents registered.</p>}</Panel>
      <Panel title="Recent ERP documents">
        {[
          ...quotes.map(x => [x.id, x.quotationNumber, x.status, '/admin/quotations/' + x.id]),
          ...purchases.map(x => [x.id, x.poNumber, x.status, '/admin/erp/purchase-orders']),
          ...invoices.map(x => [x.id, x.invoiceNumber, x.status, '/admin/billing/' + x.id]),
          ...reports.map(x => [x.id, x.reportNumber, 'Service report', '/admin/business/service-reports/' + x.id]),
        ].map(([id, name, status, href]) => <p key={id}><Link href={href} className="underline">{name}</Link> - {status}</p>)}
      </Panel>
    </>;
  } else if (view === 'service-reports') {
    const reports = await db.serviceReport.findMany({ select: { id: true, reportNumber: true, date: true, customer: { select: { companyName: true } } }, orderBy: { date: 'desc' }, take: 100 });
    content = <Panel title="Recent service reports">{reports.map(r => <p key={r.id}><Link className="underline" href={'/admin/business/service-reports/' + r.id}>{r.reportNumber}</Link> - {r.customer.companyName} - {date(r.date)}</p>)}{!reports.length && <p>No reports recorded.</p>}</Panel>;
  } else if (view === 'calibration') {
    const [equipment, records] = await Promise.all([
      db.equipment.findMany({ include: { customer: true }, orderBy: { type: 'asc' } }),
      db.calibrationRecord.findMany({ orderBy: { dueAt: 'asc' }, take: 200 }),
    ]);
    content = <>
      <Panel title="Record calibration"><BusinessForm operation="calibration" label="Save calibration">
        <SelectField name="equipmentId" label="Equipment" options={options(equipment, x => [x.type, x.serialNumber, x.customer.companyName].filter(Boolean).join(' - '))} />
        <Field name="performedAt" label="Calibrated on" type="date" /><Field name="dueAt" label="Next due date" type="date" />
        <Field name="certificateUrl" label="Certificate URL" type="url" optional /><TextArea name="notes" label="Notes" />
      </BusinessForm></Panel>
      <Panel title="Calibration history and due dates">{records.map(r => <p key={r.id}>{equipment.find(e => e.id === r.equipmentId)?.type || r.equipmentId} - calibrated {date(r.performedAt)} - due {date(r.dueAt)} {r.certificateUrl && <a href={r.certificateUrl} className="underline">Certificate</a>}</p>)}</Panel>
    </>;
  } else if (view === 'inventory') {
    const [stocks, counts, movements] = await Promise.all([
      db.warehouseStock.findMany({ include: { item: true, warehouse: true }, take: 500, orderBy: { updatedAt: 'desc' } }),
      db.stockCount.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }),
      db.erpStockMovement.findMany({ include: { item: true, warehouse: true }, orderBy: { createdAt: 'desc' }, take: 100 }),
    ]);
    content = <>
      <Panel title="Record physical count"><BusinessForm operation="stock-count" label="Record count">
        <SelectField name="itemId" label="Item" options={[...new Map(stocks.map(s => [s.itemId, [s.itemId, s.item.name]])).values()]} />
        <SelectField name="warehouseId" label="Warehouse" options={[...new Map(stocks.map(s => [s.warehouseId, [s.warehouseId, s.warehouse.name]])).values()]} />
        <Field name="quantity" label="Counted quantity" type="number" min="0" step="0.0001" /><TextArea name="notes" label="Count notes" />
      </BusinessForm></Panel>
      <Panel title="Reconciliation review">{counts.map(c => <div key={c.id} className="border-t border-current/15 py-2">
        <p>{stocks.find(s => s.itemId === c.itemId && s.warehouseId === c.warehouseId)?.item.name || c.itemId} - expected {String(c.expectedQty)} - counted {String(c.countedQty)} - {c.status}</p>
        {c.notes && <p>{c.notes}</p>}{c.status === 'PENDING_REVIEW' && <BusinessForm operation="post-count" id={c.id} label="Post stock adjustment" />}
      </div>)}</Panel>
      <Panel title="Recent stock movements">{movements.map(m => <p key={m.id}>{date(m.createdAt)} - {m.item.name} - {m.warehouse.name} - {m.type} {String(m.quantity)}</p>)}</Panel>
    </>;
  } else if (view === 'suppliers') {
    const suppliers = await db.supplier.findMany({ include: { purchaseOrders: { include: { goodsReceipts: true } } }, orderBy: { name: 'asc' } });
    const rows = suppliers.map(s => {
      const orders = s.purchaseOrders.filter(p => !['DRAFT', 'REJECTED', 'CANCELLED'].includes(p.status));
      const receipts = orders.filter(p => p.goodsReceipts.length && p.expectedDate);
      const onTime = receipts.filter(p => p.goodsReceipts.every(r => r.receiptDate <= p.expectedDate)).length;
      return [s.name, orders.length, money(orders.reduce((n, p) => n + Number(p.grandTotal), 0)), receipts.length ? `${onTime}/${receipts.length}` : '-', s.status];
    });
    content = <>
      <ReportTable title="Supplier performance" columns={['Supplier', 'Orders', 'Order value INR', 'Receipts on time', 'Status']} rows={rows} filename="supplier-performance" />
      <Panel title="Supplier purchase history">{suppliers.map(s => <details key={s.id} className="border-t border-current/15 py-2">
        <summary className="cursor-pointer">{s.name} - {s.purchaseOrders.length} orders</summary>
        {s.purchaseOrders.map(p => <p key={p.id}>{p.poNumber} - {date(p.orderDate)} - {p.status} - INR {money(p.grandTotal)}</p>)}
      </details>)}</Panel>
    </>;
  } else if (view === 'reports') {
    const report = await managementReport(input?.month);
    content = <><form className="flex gap-2"><Field name="month" label="Reporting month" type="month" value={report.month} /><button className="bg-blue-600 text-white rounded px-3">Run report</button></form>
      <ReportTable title={`Management report - ${report.month}`} columns={['Metric', 'Value']} rows={report.rows} filename={`management-${report.month}`} /></>;
  } else {
    const category = ['Quotations', 'Requisitions', 'Purchase orders', 'Invoices', 'Payments'].includes(input?.category) ? input.category : '';
    const [quotes, prs, pos, invoices, payments, requests] = await Promise.all([
      db.quotation.findMany({ where: { status: 'PENDING_APPROVAL' }, orderBy: { createdAt: 'desc' }, take: 100 }),
      db.purchaseRequisition.findMany({ where: { status: 'PENDING_APPROVAL' }, orderBy: { createdAt: 'desc' }, take: 100 }),
      db.purchaseOrder.findMany({ where: { status: 'PENDING_APPROVAL' }, orderBy: { createdAt: 'desc' }, take: 100 }),
      db.invoice.findMany({ where: { status: 'PENDING_APPROVAL' }, orderBy: { createdAt: 'desc' }, take: 100 }),
      db.paymentRequest.findMany({ where: { status: 'PENDING_APPROVAL' }, orderBy: { createdAt: 'desc' }, take: 100 }),
      db.approvalRequest.findMany({ include: { decisions: { orderBy: { decidedAt: 'desc' } } }, orderBy: { createdAt: 'desc' }, take: 100 }),
    ]);
    const pending = [
      ...quotes.map(x => ['Quotations', x.id, x.quotationNumber, '/admin/quotations/' + x.id]),
      ...prs.map(x => ['Requisitions', x.id, x.prNumber, '/admin/erp/requisitions']),
      ...pos.map(x => ['Purchase orders', x.id, x.poNumber, '/admin/erp/purchase-orders']),
      ...invoices.map(x => ['Invoices', x.id, x.invoiceNumber, '/admin/billing/' + x.id]),
      ...payments.map(x => ['Payments', x.id, x.id, '/admin/approvals']),
    ].filter(x => !category || x[0] === category);
    content = <><Link href="/admin/approvals" className="underline">Open central approval centre</Link>
      <Panel title="Pending review"><form className="flex gap-2"><select name="category" defaultValue={category} className="border border-current/20 rounded p-2"><option value="">All categories</option>{['Quotations', 'Requisitions', 'Purchase orders', 'Invoices', 'Payments'].map(c => <option key={c}>{c}</option>)}</select><button className="rounded bg-blue-600 text-white px-3">Filter</button></form>
        {pending.length ? pending.map(([type, id, label, href]) => <p key={type + id}><Link href={href} className="underline">{type} - {label}</Link></p>) : <p>No pending items in this category.</p>}
      </Panel>
      <Panel title="Approval request history">{requests.map(r => <div key={r.id} className="border-t border-current/15 py-2">
        <p>{r.category} - {r.resourceId} - {r.status} - INR {money(r.amount)} - {date(r.createdAt)}</p>
        {r.decisions.map(d => <p key={d.id} className="text-sm">{d.decision} - {date(d.decidedAt)} - {d.comments}</p>)}
      </div>)}{!requests.length && <p>No recorded approval requests.</p>}</Panel></>;
  }
  return <div className="space-y-6 max-w-7xl"><h1 className="text-2xl font-bold capitalize">Business workspace</h1>
    <nav className="flex flex-wrap gap-2 print:hidden">{views.map(v => <Link key={v} href={`/admin/business/${v}`} className={`rounded px-3 py-2 text-sm capitalize ${v === view ? 'bg-blue-600 text-white' : 'border border-current/20'}`}>{v}</Link>)}</nav>
    <h2 className="text-xl font-semibold capitalize">{view}</h2>{content}
  </div>;
}
