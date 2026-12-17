import { db } from '@/lib/db';

/**
 * Authorized ORGI AI Business Assistant & Summarization Engine.
 * Queries real PostgreSQL records across Website/CRM, Service/AMC, Inventory, Procurement, and Finance.
 * Optional GEMINI_API_KEY enhances natural-language summarization strictly from verified DB facts.
 * Never fabricates numbers and never executes protected mutations directly.
 */
async function synthesizeWithGeminiIfConfigured({ queryText, facts, dataPeriod }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const prompt = [
      'You are the ORGI Instruments & Sensors Executive AI Analyst.',
      'Summarize and analyze ONLY the verified live database facts below. Do not invent any numbers or claims.',
      `Data Period: ${dataPeriod}`,
      `User Query: ${queryText || 'Executive Management Summary'}`,
      'Verified Facts:',
      ...facts.map((f) => `- ${f}`),
      'Provide a concise 2-3 sentence executive summary and 1 recommended Admin action.',
    ].join('\n');

    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/interactions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          model: 'gemini-4-hydrogen',
          input: prompt,
        }),
      }
    );
    if (!res.ok) return null;
    const json = await res.json();
    const text =
      json?.outputs?.find((o) => o?.type === 'text')?.text?.trim() ||
      json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || null;
  } catch {
    return null;
  }
}

export async function answerBusinessQuery(queryText) {
  const q = (queryText || '').toLowerCase().trim();
  const dataPeriod = `Live Database Snapshot (${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST)`;

  const [
    itemCount,
    stocks,
    pendingPrs,
    pendingPos,
    pendingPayments,
    outstandingInvoices,
    newInquiries,
    totalInquiries,
    openQuotations,
    openWorkOrders,
    activeAmcs,
    customerInvoices,
    pendingStaff,
    emailFailedCount,
    emailSentCount,
  ] = await Promise.all([
    db.erpItem.count({ where: { isActive: true } }),
    db.warehouseStock.findMany({ include: { item: true, warehouse: true } }),
    db.purchaseRequisition.findMany({ where: { status: 'PENDING_APPROVAL' }, take: 5 }),
    db.purchaseOrder.findMany({ where: { status: 'PENDING_APPROVAL' }, include: { supplier: true }, take: 5 }),
    db.paymentRequest.findMany({ where: { status: 'PENDING_APPROVAL' }, include: { supplier: true }, take: 5 }),
    db.purchaseInvoice.aggregate({ _sum: { outstandingAmount: true }, _count: true }),
    db.inquiry.count({ where: { status: 'NEW' } }),
    db.inquiry.count(),
    db.quotation.count({ where: { status: { in: ['DRAFT', 'SENT'] } } }),
    db.workOrder.count({ where: { status: { in: ['PENDING', 'IN_PROGRESS'] } } }),
    db.aMC.count({ where: { status: 'ACTIVE' } }),
    db.invoice.aggregate({ _sum: { grandTotal: true }, _count: true }),
    db.user.count({ where: { role: 'PENDING' } }),
    db.emailDelivery.count({ where: { status: 'FAILED' } }),
    db.emailDelivery.count({ where: { status: 'SENT' } }),
  ]);

  const lowStockItems = stocks.filter((s) => Number(s.quantity) <= Number(s.item?.reorderLevel || 0));
  const totalStockValue = stocks.reduce((sum, s) => sum + Number(s.quantity) * Number(s.avgCost || 0), 0);
  const outAmt = Number(outstandingInvoices._sum.outstandingAmount || 0);
  const custRev = Number(customerInvoices._sum.grandTotal || 0);

  let title = 'ORGI Full-Application AI Executive Summary';
  let suggestedCategory = 'PROCUREMENT';
  let facts;
  let recommendation;

  if (q.includes('inventory') || q.includes('stock') || q.includes('replenish')) {
    title = 'Inventory & Replenishment Analysis';
    suggestedCategory = 'INVENTORY';
    facts = [
      `Active ERP Items: ${itemCount}`,
      `Warehouse Stock Records: ${stocks.length}`,
      `Estimated Stock Valuation (Weighted Avg): ₹${totalStockValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      `Items at/below Reorder Level: ${lowStockItems.length}`,
    ];
    recommendation = lowStockItems.length > 0
      ? `Prepare purchase requisitions for ${lowStockItems.length} low-stock item(s) and submit for Admin approval.`
      : 'All tracked warehouse stock balances are currently above reorder thresholds.';
  } else if (q.includes('payment') || q.includes('payable') || q.includes('invoice') || q.includes('finance')) {
    title = 'Financial, Payables & Billing Analysis';
    suggestedCategory = 'FINANCE';
    facts = [
      `Supplier Purchase Invoices: ${outstandingInvoices._count} | Outstanding AP: ₹${outAmt.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      `Pending Supplier Payment Approvals: ${pendingPayments.length}`,
      `Customer Invoices Generated: ${customerInvoices._count} | Total Billed: ₹${custRev.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    ];
    recommendation = pendingPayments.length > 0
      ? `Review ${pendingPayments.length} pending payment request(s) in the Central Approval Centre.`
      : 'No pending supplier payment approvals at this time.';
  } else if (q.includes('crm') || q.includes('inquir') || q.includes('customer') || q.includes('service') || q.includes('amc')) {
    title = 'CRM, Inquiries & Service Operations Summary';
    suggestedCategory = 'CRM';
    facts = [
      `New Unreviewed Customer Inquiries: ${newInquiries} (Total: ${totalInquiries})`,
      `Open Quotations (Draft/Sent): ${openQuotations}`,
      `Active Work Orders: ${openWorkOrders} | Active AMCs: ${activeAmcs}`,
      `Customer Invoices Billed: ₹${custRev.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    ];
    recommendation = newInquiries > 0
      ? `Assign or follow up on ${newInquiries} new website/portal inquiry(ies) and convert qualified leads into quotations.`
      : 'All incoming inquiries have been triaged.';
  } else {
    facts = [
      `Approvals Queue — Staff: ${pendingStaff}, PRs: ${pendingPrs.length}, POs: ${pendingPos.length}, Payments: ${pendingPayments.length}`,
      `CRM & Service — New Inquiries: ${newInquiries}/${totalInquiries}, Open Quotations: ${openQuotations}, Open Work Orders: ${openWorkOrders}, Active AMCs: ${activeAmcs}`,
      `Inventory — Active Items: ${itemCount}, Stock Valuation: ₹${totalStockValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}, Low-Stock: ${lowStockItems.length}`,
      `Finance — Supplier AP Outstanding: ₹${outAmt.toLocaleString('en-IN', { minimumFractionDigits: 2 })} | Customer Billed: ₹${custRev.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      `Email Automation — Sent: ${emailSentCount}, Failed/Pending Config: ${emailFailedCount}`,
    ];
    const totalPending = pendingStaff + pendingPrs.length + pendingPos.length + pendingPayments.length + newInquiries;
    recommendation = totalPending > 0
      ? `Attention required: ${pendingStaff + pendingPrs.length + pendingPos.length + pendingPayments.length} approval item(s) in Approval Centre and ${newInquiries} new customer inquiry(ies).`
      : 'All ORGI modules are healthy with zero pending approvals or unreviewed inquiries.';
  }

  const aiNarrative = await synthesizeWithGeminiIfConfigured({ queryText, facts, dataPeriod });

  return {
    dataPeriod,
    title,
    facts,
    recommendation,
    aiNarrative,
    suggestedCategory,
  };
}
