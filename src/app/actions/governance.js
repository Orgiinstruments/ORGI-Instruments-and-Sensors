'use server';

import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { revalidatePath } from 'next/cache';
import { publishBusinessEvent } from '@/lib/automation/eventBus';
import { runScheduledJob } from '@/lib/automation/ruleEngine';
import { answerBusinessQuery } from '@/lib/automation/aiAssistant';

async function requireGovernanceSession(adminOnly = false) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !['ADMIN', 'STAFF'].includes(session.user.role)) {
    throw new Error('Unauthorized: Requires approved ADMIN or STAFF session.');
  }
  if (adminOnly && (session.user.role !== 'ADMIN' || session.user.email?.toLowerCase() !== 'jkporgi@gmail.com')) {
    throw new Error('Forbidden: Only the authorized ADMIN can perform this action.');
  }
  return session.user;
}

export async function submitAiProposal(formData) {
  const user = await requireGovernanceSession(false);
  const prompt = formData.get('prompt')?.toString().trim() || 'Executive Management Summary';
  const result = await answerBusinessQuery(prompt);

  const proposal = await db.aiProposal.create({
    data: {
      title: result.title,
      category: result.suggestedCategory,
      prompt,
      analysis: result.facts.join(' | '),
      recommendedAction: result.recommendation,
      dataPeriod: result.dataPeriod,
      status: 'PENDING_APPROVAL',
      requestedById: user.id,
    },
  });

  await publishBusinessEvent({
    eventName: 'AI_PROPOSAL_CREATED',
    module: 'AI',
    actorId: user.id,
    entityType: 'AiProposal',
    entityId: proposal.id,
    summary: `AI Proposal "${result.title}" submitted for Admin review.`,
  });

  revalidatePath('/admin/ai-assistant');
  revalidatePath('/admin/approvals');
  return { success: true, proposal };
}

export async function decideAiProposal(formData) {
  const admin = await requireGovernanceSession(true);
  const id = formData.get('id')?.toString();
  const decision = formData.get('decision')?.toString();
  if (!id || !['APPROVED', 'REJECTED'].includes(decision)) throw new Error('Invalid decision.');

  await db.aiProposal.update({
    where: { id },
    data: { status: decision, decidedById: admin.id },
  });

  await publishBusinessEvent({
    eventName: `AI_PROPOSAL_${decision}`,
    module: 'AI',
    actorId: admin.id,
    entityType: 'AiProposal',
    entityId: id,
    summary: `AI Proposal ${id} was ${decision} by Admin.`,
  });

  revalidatePath('/admin/approvals');
  revalidatePath('/admin/ai-assistant');
  return { success: true };
}

export async function createAutomationRule(formData) {
  const admin = await requireGovernanceSession(true);
  const name = formData.get('name')?.toString().trim();
  const moduleName = formData.get('module')?.toString() || 'INVENTORY';
  const triggerType = formData.get('triggerType')?.toString() || 'THRESHOLD_BASED';
  const triggerEvent = formData.get('triggerEvent')?.toString().trim() || 'LOW_STOCK_DETECTED';
  const actionType = formData.get('actionType')?.toString() || 'PREPARE_REQUISITION';

  if (!name) throw new Error('Rule name is required.');

  const rule = await db.automationRule.create({
    data: {
      name,
      module: moduleName,
      triggerType,
      triggerEvent,
      actionType,
      requiresApproval: true,
      isActive: true,
      createdById: admin.id,
    },
  });

  await publishBusinessEvent({
    eventName: 'AUTOMATION_RULE_CREATED',
    module: 'SYSTEM',
    actorId: admin.id,
    entityType: 'AutomationRule',
    entityId: rule.id,
    summary: `Automation rule "${name}" created (${triggerEvent} -> ${actionType}).`,
  });

  revalidatePath('/admin/automation');
  return { success: true, rule };
}

export async function toggleAutomationRule(formData) {
  await requireGovernanceSession(true);
  const id = formData.get('id')?.toString();
  const nextActive = formData.get('nextActive') === 'true';
  if (!id) return;

  await db.automationRule.update({
    where: { id },
    data: { isActive: nextActive },
  });
  revalidatePath('/admin/automation');
}

export async function runScheduledJobAction(formData) {
  const admin = await requireGovernanceSession(true);
  const jobKey = formData.get('jobKey')?.toString() || 'DAILY_APPROVAL_SUMMARY';
  await runScheduledJob(jobKey, admin.id);
  revalidatePath('/admin/automation');
  revalidatePath('/admin/notifications');
}

export async function markNotificationRead(formData) {
  await requireGovernanceSession(false);
  const id = formData.get('id')?.toString();
  if (!id) return;
  await db.notification.update({ where: { id }, data: { read: true } });
  revalidatePath('/admin/notifications');
}
