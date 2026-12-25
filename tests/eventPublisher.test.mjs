import test from 'node:test';
import assert from 'node:assert/strict';
import { publishEvent } from '../src/lib/automation/eventPublisher.js';

function setup() {
  const calls = [];
  const db = {
    businessEvent: { create: async () => { calls.push('event'); } },
    user: { findUnique: async () => ({ id: 'admin' }) },
    notification: { create: async () => { calls.push('notification'); } },
    emailDelivery: { upsert: async () => { calls.push('queue'); return { id: 'delivery' }; } },
  };
  const deps = {
    db, adminEmail: 'admin@example.com', siteUrl: 'https://example.com',
    dispatch: async id => { calls.push(`dispatch:${id}`); },
    logError: step => calls.push(`error:${step}`),
  };
  const event = { eventName: 'INQUIRY_CREATED', module: 'CRM', entityType: 'INQUIRY', entityId: '1' };
  return { calls, deps, event };
}

test('dispatches the newly queued delivery', async () => {
  const { calls, deps, event } = setup();
  assert.equal((await publishEvent(deps, event)).ok, true);
  assert.deepEqual(calls, ['event', 'notification', 'queue', 'dispatch:delivery']);
});

test('an in-app notification failure still queues the email', async () => {
  const { calls, deps, event } = setup();
  deps.db.notification.create = async () => { throw Error('unavailable'); };
  assert.equal((await publishEvent(deps, event)).ok, false);
  assert.deepEqual(calls, ['event', 'error:in-app notification', 'queue', 'dispatch:delivery']);
});

test('notification-only events do not queue email', async () => {
  const { calls, deps, event } = setup();
  await publishEvent(deps, { ...event, notifyAdminEmail: false });
  assert.deepEqual(calls, ['event', 'notification']);
});
