import { db } from '@/lib/db';
import { monthRange } from './calendar.mjs';

const amount = x => Number(x || 0).toFixed(2);
// Dashboard totals use database aggregates instead of loading invoice and payment rows.
export async function dashboardFinance() {
  const range = monthRange();
  const dates = { gte: range.from, lt: range.to };
  const [sales, payments, expenses, balances] = await Promise.all([
    db.invoice.aggregate({ where: { issueDate: dates, status: { not: 'CANCELLED' } }, _sum: { grandTotal: true } }),
    db.payment.aggregate({ where: { date: dates }, _sum: { amount: true } }),
    db.expense.aggregate({ where: { expenseDate: dates, status: { in: ['APPROVED', 'POSTED'] } }, _sum: { amount: true } }),
    db.$queryRaw`SELECT COALESCE(SUM(GREATEST(0, i."grandTotal" - COALESCE(p.paid, 0))), 0) AS total
      FROM "Invoice" i
      LEFT JOIN (SELECT "invoiceId", SUM(amount) AS paid FROM "Payment" GROUP BY "invoiceId") p ON p."invoiceId" = i.id
      WHERE i.status IN ('ISSUED', 'SENT', 'PARTIALLY_PAID', 'OVERDUE')`,
  ]);
  return { month: range.month, rows: [
    ['Invoiced sales (INR)', amount(sales._sum.grandTotal)],
    ['Customer payments received (INR)', amount(payments._sum.amount)],
    ['Approved expenses (INR)', amount(expenses._sum.amount)],
    ['Outstanding receivables, current (INR)', amount(balances[0]?.total)],
  ] };
}
export async function managementReport(month, userId) {
  const range = monthRange(month);
  const dates = { gte: range.from, lt: range.to };
  if (userId) {
    const [orders, visits, reports, followUps, requisitions] = await Promise.all([
      db.workOrder.findMany({ where: { assignedToId: userId, updatedAt: dates }, select: { status: true } }),
      db.serviceVisit.findMany({ where: { technicianId: userId, date: dates }, select: { status: true } }),
      db.serviceReport.count({ where: { technicianId: userId, date: dates } }),
      db.followUp.findMany({ where: { userId, date: dates }, select: { status: true } }),
      db.purchaseRequisition.count({ where: { requestedById: userId, createdAt: dates } }),
    ]);
    return { month: range.month, rows: [
      ['Work orders updated', orders.length], ['Work orders completed', orders.filter(x => ['COMPLETED', 'CLOSED'].includes(x.status)).length],
      ['Service visits scheduled', visits.length], ['Visits completed', visits.filter(x => x.status === 'COMPLETED').length],
      ['Service reports', reports], ['Follow-ups', followUps.length], ['Follow-ups completed', followUps.filter(x => x.status === 'COMPLETED').length],
      ['Requisitions submitted', requisitions],
    ] };
  }
  const [invoices, payments, expenses, purchases, reports, movements, quotes, visits] = await Promise.all([
    db.invoice.findMany({ where: { issueDate: dates, status: { not: 'CANCELLED' } }, select: { grandTotal: true } }),
    db.payment.aggregate({ where: { date: dates }, _sum: { amount: true } }),
    db.expense.aggregate({ where: { expenseDate: dates, status: { in: ['APPROVED', 'POSTED'] } }, _sum: { amount: true } }),
    db.purchaseOrder.aggregate({ where: { orderDate: dates, status: { notIn: ['DRAFT', 'REJECTED', 'CANCELLED'] } }, _sum: { grandTotal: true }, _count: true }),
    db.serviceReport.count({ where: { date: dates } }),
    db.erpStockMovement.count({ where: { createdAt: dates } }),
    db.quotation.count({ where: { createdAt: dates } }),
    db.serviceVisit.count({ where: { date: dates, status: 'COMPLETED' } }),
  ]);
  const outstanding = await db.invoice.findMany({ where: { status: { in: ['ISSUED', 'SENT', 'PARTIALLY_PAID', 'OVERDUE'] } }, include: { payments: true } });
  const balance = outstanding.reduce((sum, x) => sum + Math.max(0, x.grandTotal - x.payments.reduce((n, p) => n + p.amount, 0)), 0);
  return { month: range.month, rows: [
    ['Invoiced sales (INR)', amount(invoices.reduce((n, x) => n + x.grandTotal, 0))],
    ['Customer payments received (INR)', amount(payments._sum.amount)], ['Approved expenses (INR)', amount(expenses._sum.amount)],
    ['Outstanding receivables, current (INR)', amount(balance)], ['Quotations created', quotes],
    ['Purchase orders', purchases._count], ['Purchase order value (INR)', amount(purchases._sum.grandTotal)],
    ['Completed visits', visits], ['Service reports', reports], ['Inventory movements', movements],
  ] };
}
