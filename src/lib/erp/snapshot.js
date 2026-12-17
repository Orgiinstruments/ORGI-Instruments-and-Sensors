import crypto from 'node:crypto';

/**
 * Produces a deterministic canonical JSON string (sorted object keys)
 * and SHA-256 hash for immutable approval snapshot binding.
 */
export function canonicalizeSnapshot(payload) {
  if (payload === null || typeof payload !== 'object') {
    return JSON.stringify(payload);
  }
  if (Array.isArray(payload)) {
    return `[${payload.map((item) => canonicalizeSnapshot(item)).join(',')}]`;
  }
  const sortedKeys = Object.keys(payload).sort();
  const entries = sortedKeys.map((k) => `${JSON.stringify(k)}:${canonicalizeSnapshot(payload[k])}`);
  return `{${entries.join(',')}}`;
}

export function computeSnapshotHash(payload) {
  const canonical = canonicalizeSnapshot(payload);
  return crypto.createHash('sha256').update(canonical).digest('hex');
}

export function verifyApprovalIntegrity({ approvalRequest, currentPayload, now = new Date() }) {
  if (!approvalRequest) {
    return { valid: false, reason: 'Approval request not found.' };
  }
  if (approvalRequest.status !== 'APPROVED') {
    return { valid: false, reason: `Approval status is ${approvalRequest.status}, expected APPROVED.` };
  }
  if (approvalRequest.executedAt) {
    return { valid: false, reason: 'Approval has already been executed (duplicate execution blocked).' };
  }
  if (approvalRequest.expiresAt && new Date(approvalRequest.expiresAt) < now) {
    return { valid: false, reason: 'Approval has expired and requires reapproval.' };
  }
  if (approvalRequest.snapshotHash && currentPayload !== undefined) {
    const currentHash = computeSnapshotHash(currentPayload);
    if (currentHash !== approvalRequest.snapshotHash) {
      return { valid: false, reason: 'Material modification detected (snapshot hash mismatch). Reapproval required.' };
    }
  }
  return { valid: true };
}
