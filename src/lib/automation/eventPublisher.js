export async function publishEvent({ db, dispatch, adminEmail, siteUrl, logError }, event) {
  const {
    eventName, module, actorId = null, entityType, entityId, severity = 'INFO',
    summary, metadata = null, notifyAdminEmail = true, dispatchImmediately = true,
    correlationId = null,
  } = event;
  const corrId = correlationId || `${module}-${entityId}-${Date.now()}`;
  let ok = true;
  const attempt = async (step, operation) => {
    try {
      return await operation();
    } catch (err) {
      ok = false;
      logError(step, err);
      return null;
    }
  };

  await attempt('business event', () => db.businessEvent.create({ data: {
    eventName, module, actorId, entityType, entityId: String(entityId), severity,
    summary, metadata: metadata ? JSON.stringify(metadata) : null, correlationId: corrId,
  } }));

  await attempt('in-app notification', async () => {
    const admin = await db.user.findUnique({ where: { email: adminEmail }, select: { id: true } });
    if (!admin) return;
    await db.notification.create({ data: {
      userId: admin.id, type: eventName, title: `[${module}] ${eventName.replace(/_/g, ' ')}`,
      message: summary, entityType, entityId: String(entityId), read: false,
    } });
  });

  if (notifyAdminEmail) {
    const idempotencyKey = `${eventName}:${entityType}:${entityId}:${corrId}`;
    const delivery = await attempt('email queue', () => db.emailDelivery.upsert({
      where: { idempotencyKey }, update: {},
      create: {
        recipient: adminEmail, subject: `[ORGI ${module}] ${eventName.replace(/_/g, ' ')}`,
        bodyText: [
          'ORGI Instruments & Sensors — Automated Notification', '', `Event: ${eventName}`,
          `Module: ${module}`, `Severity: ${severity}`, `Summary: ${summary}`,
          `Reference: ${entityType} (${entityId})`,
          `Timestamp (IST): ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`,
          '', `Review in Admin Panel: ${siteUrl}${String(entityType).toUpperCase() === 'INQUIRY' ? `/admin/inquiries/${entityId}` : '/admin/approvals'}`,
        ].join('\n'),
        provider: 'SMTP', status: 'QUEUED', idempotencyKey,
      },
    }));
    if (delivery && dispatchImmediately) await attempt('email dispatch', () => dispatch(delivery.id));
  }
  return { ok, correlationId: corrId };
}
