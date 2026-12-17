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

    const [
      users,
      customers,
      inquiries,
      quotations,
      workOrders,
      invoices,
      payments,
      erpSuppliers,
      purchaseRequisitions,
      purchaseOrders,
      goodsReceipts,
      purchaseInvoices,
      supplierPayments,
      erpItems,
      media,
      documents,
      settings,
    ] = await Promise.all([
      db.user.findMany({
        where: whereCreated,
        select: { id: true, name: true, email: true, role: true, emailVerified: true, createdAt: true },
      }),
      db.customer.findMany({ where: whereCreated }),
      db.inquiry.findMany({ where: whereCreated }),
      db.quotation.findMany({ where: whereCreated, include: { items: true } }),
      db.workOrder.findMany({ where: whereCreated }),
      db.invoice.findMany({ where: whereCreated, include: { items: true } }),
      db.payment.findMany({ where: whereCreated }),
      db.erpSupplier.findMany({ where: whereCreated }),
      db.purchaseRequisition.findMany({ where: whereCreated, include: { items: true } }),
      db.purchaseOrder.findMany({ where: whereCreated, include: { items: true } }),
      db.goodsReceipt.findMany({ where: whereCreated, include: { items: true } }),
      db.purchaseInvoice.findMany({ where: whereCreated }),
      db.supplierPayment.findMany({ where: whereCreated }),
      db.erpItem.findMany(),
      db.media.findMany({ where: whereCreated }),
      db.document.findMany({ where: whereCreated }),
      db.setting.findMany(),
    ]);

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
        erpSuppliers: erpSuppliers.length,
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
        erpSuppliers,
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
