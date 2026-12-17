import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canonicalizeSnapshot,
  computeSnapshotHash,
  verifyApprovalIntegrity,
} from '../src/lib/erp/snapshot.js';

test('canonicalizeSnapshot produces deterministic output regardless of key order', () => {
  const a = { supplierId: 'sup-1', amount: 5000, items: [{ id: 'i1', qty: 2 }] };
  const b = { items: [{ qty: 2, id: 'i1' }], amount: 5000, supplierId: 'sup-1' };
  assert.equal(canonicalizeSnapshot(a), canonicalizeSnapshot(b));
  assert.equal(computeSnapshotHash(a), computeSnapshotHash(b));
});

test('verifyApprovalIntegrity detects material modification (tamper / reapproval required)', () => {
  const originalPayload = { supplierId: 'sup-1', grandTotal: 11800 };
  const approvalRequest = {
    status: 'APPROVED',
    snapshotHash: computeSnapshotHash(originalPayload),
    expiresAt: new Date(Date.now() + 3600000),
    executedAt: null,
  };

  const modifiedPayload = { supplierId: 'sup-1', grandTotal: 12000 };
  const res = verifyApprovalIntegrity({ approvalRequest, currentPayload: modifiedPayload });
  assert.equal(res.valid, false);
  assert.match(res.reason, /hash mismatch/i);
});

test('verifyApprovalIntegrity rejects expired approvals', () => {
  const payload = { supplierId: 'sup-1', grandTotal: 11800 };
  const approvalRequest = {
    status: 'APPROVED',
    snapshotHash: computeSnapshotHash(payload),
    expiresAt: new Date(Date.now() - 1000),
    executedAt: null,
  };

  const res = verifyApprovalIntegrity({ approvalRequest, currentPayload: payload });
  assert.equal(res.valid, false);
  assert.match(res.reason, /expired/i);
});

test('verifyApprovalIntegrity blocks duplicate execution and non-APPROVED states', () => {
  const payload = { supplierId: 'sup-1', grandTotal: 11800 };
  const hash = computeSnapshotHash(payload);

  const alreadyExecuted = verifyApprovalIntegrity({
    approvalRequest: { status: 'APPROVED', snapshotHash: hash, executedAt: new Date() },
    currentPayload: payload,
  });
  assert.equal(alreadyExecuted.valid, false);
  assert.match(alreadyExecuted.reason, /already been executed/i);

  const stillPending = verifyApprovalIntegrity({
    approvalRequest: { status: 'PENDING', snapshotHash: hash, executedAt: null },
    currentPayload: payload,
  });
  assert.equal(stillPending.valid, false);
  assert.match(stillPending.reason, /PENDING/);
});
