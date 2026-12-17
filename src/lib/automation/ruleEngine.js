import { db } from '@/lib/db';
import { publishBusinessEvent } from './eventBus';
import { answerBusinessQuery } from './aiAssistant';

/**
 * Evaluates active automation rules for an event, preventing recursion and routing
 * any consequential action through the centralized Approval Centre.
 */
export async function evaluateAutomationRules({ triggerEvent, _module, entityId, actorId = null, depth = 0 }) {
  if (depth > 1) return { skipped: true, reason: 'Recursion guard triggered' };

  const rules = await db.automationRule.findMany({
    where: { isActive: true, triggerEvent },
  });

  const results = [];
  for (const rule of rules) {
    const corrId = `AUTO-${rule.id}-${entityId}-${Date.now()}`;
    try {
      let approvalRequestId = null;
      let status = 'EXECUTED';

      if (rule.requiresApproval) {
        const req = await db.approvalRequest.create({
          data: {
            category: `AUTOMATION_${rule.module}`,
            resourceId: entityId,
            mode: 'MANUAL_ASSIGNMENT',
            amount: 0,
            requestedById: actorId || 'SYSTEM_AUTOMATION',
            status: 'PENDING',
          },
        });
        approvalRequestId = req.id;
        status = 'PENDING_APPROVAL';
      }

      const exec = await db.automationExecution.create({
        data: {
          ruleId: rule.id,
          triggerSource: triggerEvent,
          proposedAction: rule.actionType,
          approvalRequestId,
          status,
          correlationId: corrId,
        },
      });

      await db.automationRule.update({
        where: { id: rule.id },
        data: { lastRunAt: new Date() },
      });

      results.push(exec);
    } catch (err) {
      await db.automationExecution.create({
        data: {
          ruleId: rule.id,
          triggerSource: triggerEvent,
          proposedAction: rule.actionType,
          status: 'FAILED',
          failureReason: err?.message || 'Execution error',
          correlationId: corrId,
        },
      });
    }
  }

  return { executed: results.length, results };
}

/**
 * Durable scheduled job runner (Asia/Kolkata business schedule).
 * All consequential proposals or drafts require Admin approval before execution.
 */
export async function runScheduledJob(jobKey, actorId = null) {
  const now = new Date();
  let summary;

  if (jobKey === 'DAILY_LOW_STOCK_CHECK') {
    const items = await db.erpItem.findMany({
      where: { isActive: true },
      include: { warehouseStocks: true },
    });
    const lowStock = items.filter((item) => {
      const total = item.warehouseStocks.reduce((acc, s) => acc + Number(s.quantity), 0);
      return total <= Number(item.reorderLevel);
    });

    let draftedPrs = 0;
    for (const item of lowStock) {
      const existingOpenPr = await db.purchaseRequisitionItem.findFirst({
        where: {
          itemId: item.id,
          requisition: { status: { in: ['DRAFT', 'SUBMITTED', 'PENDING_APPROVAL', 'APPROVED'] } },
        },
      });
      if (!existingOpenPr) {
        const currentQty = item.warehouseStocks.reduce((acc, s) => acc + Number(s.quantity), 0);
        const suggestedQty = Math.max(Number(item.minStock || 10) - currentQty, 1);
        const prNumber = `PR-AUTO-${Date.now().toString().slice(-6)}`;
        const unitPrice = Number(item.purchasePrice || 0);
        await db.purchaseRequisition.create({
          data: {
            prNumber,
            requestedById: 'SYSTEM_AUTOMATION',
            department: 'Inventory Automation',
            priority: 'HIGH',
            justification: `Auto-prepared replenishment for low-stock item ${item.code} (Current: ${currentQty}, Reorder: ${item.reorderLevel}). Awaiting Admin approval.`,
            status: 'PENDING_APPROVAL',
            totalEstimated: suggestedQty * unitPrice,
            items: {
              create: [{ itemId: item.id, quantity: suggestedQty, uom: item.uom, estimatedPrice: unitPrice }],
            },
          },
        });
        draftedPrs += 1;
      }
    }

    summary = `Checked ${items.length} active ERP items; ${lowStock.length} low-stock, ${draftedPrs} PR(s) prepared for Admin approval.`;
    if (lowStock.length > 0) {
      await publishBusinessEvent({
        eventName: 'LOW_STOCK_AUTO_REQUISITION',
        module: 'INVENTORY',
        actorId: actorId || 'SYSTEM_AUTOMATION',
        entityType: 'PurchaseRequisition',
        entityId: lowStock.map((i) => i.code).join(',').slice(0, 60),
        severity: 'WARNING',
        summary,
      });
    }
  } else if (jobKey === 'DAILY_AMC_RENEWAL_CHECK') {
    const in30Days = new Date(now.getTime() + 30 * 86400000);
    const expiringAmcs = await db.aMC.findMany({
      where: { status: 'ACTIVE', endDate: { lte: in30Days } },
      include: { customer: { select: { companyName: true, contactPerson: true } } },
    });
    summary = `Found ${expiringAmcs.length} active AMC contract(s) expiring within 30 days.`;
    if (expiringAmcs.length > 0) {
      await db.aiProposal.create({
        data: {
          title: `AMC Renewal Proposals (${expiringAmcs.length} Due)`,
          category: 'SERVICE',
          prompt: 'Scheduled AMC & Calibration Renewal Check',
          analysis: expiringAmcs.map((a) => `${a.amcNumber} (${a.customer?.companyName || a.customer?.contactPerson})`).join(', '),
          recommendedAction: 'Approve sending AMC renewal & calibration schedule reminders to the listed customers.',
          status: 'PENDING_APPROVAL',
          requestedById: 'SYSTEM_AUTOMATION',
        },
      });
      await publishBusinessEvent({
        eventName: 'AMC_RENEWAL_DUE',
        module: 'SERVICE',
        actorId: actorId || 'SYSTEM_AUTOMATION',
        entityType: 'AiProposal',
        entityId: 'AMC_RENEWAL',
        severity: 'WARNING',
        summary,
      });
    }
  } else if (jobKey === 'DAILY_INVOICE_DUE_CHECK') {
    const in7Days = new Date(now.getTime() + 7 * 86400000);
    const [dueSupplierInvoices, overdueCustomerInvoices] = await Promise.all([
      db.purchaseInvoice.findMany({
        where: { outstandingAmount: { gt: 0 }, dueDate: { lte: in7Days }, status: { not: 'CANCELLED' } },
        include: { supplier: { select: { name: true } } },
      }),
      db.invoice.findMany({
        where: { status: { in: ['ISSUED', 'PARTIALLY_PAID'] }, dueDate: { lte: now } },
      }),
    ]);
    summary = `Due/Overdue Check — Supplier Invoices due in 7d: ${dueSupplierInvoices.length}, Overdue Customer Invoices: ${overdueCustomerInvoices.length}.`;
    if (dueSupplierInvoices.length > 0 || overdueCustomerInvoices.length > 0) {
      await db.aiProposal.create({
        data: {
          title: `Invoice Due & Payables Alert`,
          category: 'FINANCE',
          prompt: 'Scheduled Supplier & Customer Invoice Due Check',
          analysis: summary,
          recommendedAction: 'Review due supplier bills for payment request preparation and follow up on overdue customer invoices.',
          status: 'PENDING_APPROVAL',
          requestedById: 'SYSTEM_AUTOMATION',
        },
      });
      await publishBusinessEvent({
        eventName: 'INVOICE_DUE_ALERT',
        module: 'FINANCE',
        actorId: actorId || 'SYSTEM_AUTOMATION',
        entityType: 'AiProposal',
        entityId: 'INVOICE_DUE',
        severity: 'WARNING',
        summary,
      });
    }
  } else if (jobKey === 'DAILY_CRM_FOLLOWUP_CHECK') {
    const cutoff24h = new Date(now.getTime() - 24 * 3600000);
    const staleInquiries = await db.inquiry.findMany({
      where: { status: 'NEW', createdAt: { lte: cutoff24h } },
      take: 10,
    });
    summary = `Found ${staleInquiries.length} uncontacted inquiry(ies) older than 24 hours.`;
    if (staleInquiries.length > 0) {
      await db.aiProposal.create({
        data: {
          title: `CRM Follow-Up Needed (${staleInquiries.length} Inquiries)`,
          category: 'CRM',
          prompt: 'Scheduled Uncontacted Inquiry Triage',
          analysis: staleInquiries.map((i) => `${i.referenceNumber} (${i.name})`).join(', '),
          recommendedAction: 'Approve customer follow-up outreach or assign to staff for quotation preparation.',
          status: 'PENDING_APPROVAL',
          requestedById: 'SYSTEM_AUTOMATION',
        },
      });
      await publishBusinessEvent({
        eventName: 'CRM_FOLLOWUP_DUE',
        module: 'CRM',
        actorId: actorId || 'SYSTEM_AUTOMATION',
        entityType: 'AiProposal',
        entityId: 'CRM_FOLLOWUP',
        severity: 'INFO',
        summary,
      });
    }
  } else if (jobKey === 'DAILY_APPROVAL_SUMMARY') {
    const [pendingPr, pendingPo, pendingPay, pendingStaff, pendingAi] = await Promise.all([
      db.purchaseRequisition.count({ where: { status: 'PENDING_APPROVAL' } }),
      db.purchaseOrder.count({ where: { status: 'PENDING_APPROVAL' } }),
      db.paymentRequest.count({ where: { status: 'PENDING_APPROVAL' } }),
      db.user.count({ where: { role: 'PENDING' } }),
      db.aiProposal.count({ where: { status: 'PENDING_APPROVAL' } }),
    ]);
    summary = `Pending Approvals — Staff: ${pendingStaff}, PRs: ${pendingPr}, POs: ${pendingPo}, Payments: ${pendingPay}, AI Proposals: ${pendingAi}.`;
    await publishBusinessEvent({
      eventName: 'DAILY_APPROVAL_SUMMARY',
      module: 'SYSTEM',
      actorId,
      entityType: 'ApprovalCentre',
      entityId: 'DAILY',
      severity: 'INFO',
      summary,
    });
  } else if (jobKey === 'AI_DAILY_EXECUTIVE_SUMMARY' || jobKey === 'WEEKLY_EXECUTIVE_REPORT') {
    const aiReport = await answerBusinessQuery('Generate executive summary');
    summary = aiReport.aiNarrative || `${aiReport.facts.join(' | ')} — Recommendation: ${aiReport.recommendation}`;
    await db.aiProposal.create({
      data: {
        title: jobKey === 'WEEKLY_EXECUTIVE_REPORT' ? 'Weekly Executive & Financial Report' : 'Daily AI Executive Summary',
        category: aiReport.suggestedCategory,
        prompt: jobKey,
        analysis: aiReport.facts.join(' | '),
        recommendedAction: aiReport.recommendation,
        dataPeriod: aiReport.dataPeriod,
        status: 'PENDING_APPROVAL',
        requestedById: 'SYSTEM_AUTOMATION',
      },
    });
    await publishBusinessEvent({
      eventName: jobKey,
      module: 'AI',
      actorId: actorId || 'SYSTEM_AUTOMATION',
      entityType: 'AiProposal',
      entityId: jobKey,
      severity: 'INFO',
      summary,
    });
  } else {
    summary = `Executed scheduled job ${jobKey}.`;
  }

  const job = await db.scheduledJob.upsert({
    where: { jobKey },
    update: { lastRunAt: now, lastStatus: 'SUCCESS', lastSummary: summary },
    create: {
      jobKey,
      name: jobKey.replace(/_/g, ' '),
      cronExpression: '30 3 * * *',
      timezone: 'Asia/Kolkata',
      lastRunAt: now,
      lastStatus: 'SUCCESS',
      lastSummary: summary,
    },
  });

  return job;
}
