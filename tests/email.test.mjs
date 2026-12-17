import test from 'node:test';
import assert from 'node:assert/strict';
import { getActiveEmailProvider } from '../src/lib/automation/emailProvider.js';

test('getActiveEmailProvider returns SMTP when SMTP_HOST is configured', () => {
  const prevSmtp = process.env.SMTP_HOST;

  process.env.SMTP_HOST = 'smtp.gmail.com';
  assert.equal(getActiveEmailProvider(), 'SMTP');

  delete process.env.SMTP_HOST;
  assert.equal(getActiveEmailProvider(), null);

  if (prevSmtp) process.env.SMTP_HOST = prevSmtp;
});
