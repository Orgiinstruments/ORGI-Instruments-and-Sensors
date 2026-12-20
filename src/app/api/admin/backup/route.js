import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { db } from '@/lib/db';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (
      !session?.user ||
      session.user.role !== 'ADMIN' ||
      session.user.email?.toLowerCase() !== 'jkporgi@gmail.com'
    ) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const scope = searchParams.get('scope') || 'month';
    const monthParam = searchParams.get('month');

    let dateFilter = undefined;
    let label = 'full';

    if (scope !== 'all') {
      const now = new Date();
      const target = monthParam && /^\d{4}-\d{2}$/.test(monthParam)
        ? monthParam
        : `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
      const [yearStr, monStr] = target.split('-');
      const start = new Date(Date.UTC(Number(yearStr), Number(monStr) - 1, 1));
      const end = new Date(Date.UTC(Number(yearStr), Number(monStr), 1));
      dateFilter = { gte: start, lt: end };
      label = target;
    }

    const whereCreated = dateFilter ? { createdAt: dateFilter } : undefined;

    // Fetch sequentially to stay well within Supabase pooler connection limits
    const users = await db.user.findMany({
      where: whereCreated,
      select: { id: true, name: true, email: true, role: true, emailVerified: true, createdAt: true },
    });
    const customers = await db.customer.findMany({ where: whereCreated });
    const inquiries = await db.inquiry.findMany({ where: whereCreated });
    const quotations = await db.quotation.findMany({ where: whereCreated, include: { items: true } });
    const workOrders = await db.workOrder.findMany({ where: whereCreated });
    const invoices = await db.invoice.findMany({ where: whereCreated, include: { items: true } });
    const payments = await db.payment.findMany({ where: whereCreated });
    const suppliers = await db.supplier.findMany({ where: whereCreated });
    const purchaseRequisitions = await db.purchaseRequisition.findMany({ where: whereCreated, include: { items: true } });
    const purchaseOrders = await db.purchaseOrder.findMany({ where: whereCreated, include: { items: true } });
    const goodsReceipts = await db.goodsReceipt.findMany({ where: whereCreated, include: { items: true } });
    const purchaseInvoices = await db.purchaseInvoice.findMany({ where: whereCreated });
    const supplierPayments = await db.supplierPayment.findMany({ where: whereCreated });
    const erpItems = await db.erpItem.findMany();
    const media = await db.media.findMany({ where: whereCreated });
    const documents = await db.document.findMany({ where: whereCreated });
    const settings = await db.setting.findMany();

    const payload = {
      exportedAt: new Date().toISOString(),
      exportedBy: session.user.email,
      scope: label,
      recordCounts: {
        users: users.length,
        customers: customers.length,
        inquiries: inquiries.length,
        quotations: quotations.length,
        workOrders: workOrders.length,
        invoices: invoices.length,
        payments: payments.length,
        suppliers: suppliers.length,
        purchaseRequisitions: purchaseRequisitions.length,
        purchaseOrders: purchaseOrders.length,
        goodsReceipts: goodsReceipts.length,
        purchaseInvoices: purchaseInvoices.length,
        supplierPayments: supplierPayments.length,
        erpItems: erpItems.length,
        media: media.length,
        documents: documents.length,
        settings: settings.length,
      },
      data: {
        users,
        customers,
        inquiries,
        quotations,
        workOrders,
        invoices,
        payments,
        suppliers,
        purchaseRequisitions,
        purchaseOrders,
        goodsReceipts,
        purchaseInvoices,
        supplierPayments,
        erpItems,
        media,
        documents,
        settings,
      },
    };

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="orgi-backup-${label}.json"`,
      },
    });
  } catch (error) {
    console.error('Backup export error:', error);
    return NextResponse.json({ error: 'Failed to generate backup archive.' }, { status: 500 });
  }
}
