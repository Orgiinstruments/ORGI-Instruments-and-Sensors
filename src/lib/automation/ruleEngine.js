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
    summary = `Checked ${items.length} active ERP items; ${lowStock.length} item(s) at or below reorder level.`;
    if (lowStock.length > 0) {
      await publishBusinessEvent({
        eventName: 'LOW_STOCK_ALERT',
        module: 'INVENTORY',
        actorId,
        entityType: 'ErpItem',
        entityId: lowStock.map((i) => i.code).join(',').slice(0, 60),
        severity: 'WARNING',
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
  } else if (jobKey === 'AI_DAILY_EXECUTIVE_SUMMARY') {
    const aiReport = await answerBusinessQuery('Generate executive summary');
    summary = aiReport.aiNarrative || `${aiReport.facts.join(' | ')} — Recommendation: ${aiReport.recommendation}`;
    await publishBusinessEvent({
      eventName: 'AI_DAILY_EXECUTIVE_SUMMARY',
      module: 'AI',
      actorId,
      entityType: 'AiAssistant',
      entityId: 'DAILY_SUMMARY',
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
      cronExpression: '0 9 * * *',
      timezone: 'Asia/Kolkata',
      lastRunAt: now,
      lastStatus: 'SUCCESS',
      lastSummary: summary,
    },
  });

  return job;
}
