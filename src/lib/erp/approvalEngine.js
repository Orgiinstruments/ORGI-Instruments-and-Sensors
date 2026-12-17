import { db } from '@/lib/db';
import { canonicalizeSnapshot, computeSnapshotHash, verifyApprovalIntegrity } from './snapshot';

/**
 * Configurable 3-mode Approval Engine with immutable canonical snapshot binding,
 * expiry enforcement, self-approval prevention, and idempotent execution.
 */
export async function evaluateApprovalPolicy({
  category,
  resourceId = 'PENDING_LINK',
  amount,
  requestedById,
  assignedToId = null,
  snapshotPayload = null,
  revision = 1,
  expiresInHours = 72,
}) {
  const policy = await db.approvalPolicy.findUnique({ where: { category } });
  const mode = policy?.mode || 'AMOUNT_BASED';
  const allowSelfApprove = policy?.allowSelfApprove ?? false;

  const snapshotJson = snapshotPayload ? canonicalizeSnapshot(snapshotPayload) : null;
  const snapshotHash = snapshotPayload ? computeSnapshotHash(snapshotPayload) : null;
  const expiresAt = expiresInHours ? new Date(Date.now() + expiresInHours * 3600000) : null;

  const request = await db.approvalRequest.create({
    data: {
      category,
      resourceId,
      mode,
      amount,
      requestedById,
      assignedToId: mode === 'MANUAL_ASSIGNMENT' ? assignedToId : null,
      status: 'PENDING',
      revision,
      snapshotJson,
      snapshotHash,
      expiresAt,
    },
  });

  return { request, mode, allowSelfApprove };
}

export async function recordApprovalDecision({ approvalRequestId, decidedById, decidedByRole, decision, comments = '' }) {
  if (decidedByRole !== 'ADMIN') {
    throw new Error('Forbidden: Only ADMIN can approve or reject ERP transactions.');
  }
  if (!['APPROVED', 'REJECTED', 'RETURNED_FOR_CORRECTION'].includes(decision)) {
    throw new Error('Invalid approval decision.');
  }

  const req = await db.approvalRequest.findUnique({ where: { id: approvalRequestId } });
  if (!req) throw new Error('Approval request not found.');
  if (req.status !== 'PENDING') throw new Error('Approval request has already been decided.');

  const policy = await db.approvalPolicy.findUnique({ where: { category: req.category } });
  if (!policy?.allowSelfApprove && req.requestedById === decidedById) {
    throw new Error('Self-approval is not permitted by policy.');
  }

  return db.$transaction(async (tx) => {
    await tx.approvalDecision.create({
      data: {
        approvalRequestId,
        decidedById,
        decision,
        comments,
      },
    });
    return tx.approvalRequest.update({
      where: { id: approvalRequestId },
      data: { status: decision },
    });
  });
}

export async function executeApprovedRequest({ approvalRequestId, currentPayload, executionKey }) {
  const req = await db.approvalRequest.findUnique({ where: { id: approvalRequestId } });
  const check = verifyApprovalIntegrity({ approvalRequest: req, currentPayload });
  if (!check.valid) {
    throw new Error(check.reason);
  }

  // Atomic conditional update prevents concurrent double-execution
  const updated = await db.approvalRequest.updateMany({
    where: {
      id: approvalRequestId,
      status: 'APPROVED',
      executedAt: null,
    },
    data: {
      status: 'EXECUTED',
      executedAt: new Date(),
      executionKey: executionKey || `EXEC-${approvalRequestId}`,
    },
  });

  if (updated.count === 0) {
    throw new Error('Concurrent or duplicate execution detected.');
  }

  return { executed: true, approvalRequestId };
}
