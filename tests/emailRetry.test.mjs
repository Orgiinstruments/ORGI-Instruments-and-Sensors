import test from 'node:test';
import assert from 'node:assert/strict';
import { emailFailureState, MAX_EMAIL_ATTEMPTS } from '../src/lib/automation/emailRetry.js';

test('email failures remain retryable until the attempt limit', () => {
  assert.deepEqual(emailFailureState(0), { attempts: 1, status: 'RETRYING' });
  assert.deepEqual(emailFailureState(MAX_EMAIL_ATTEMPTS - 1), {
    attempts: MAX_EMAIL_ATTEMPTS,
    status: 'FAILED',
  });
});
