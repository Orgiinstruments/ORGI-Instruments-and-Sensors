import { db } from './db';

const notifCache = globalThis.__orgiAdminNotifCache || (globalThis.__orgiAdminNotifCache = new Map());

export async function getCachedAdminNotifications(userId) {
  const cached = notifCache.get(userId);
  if (cached && Date.now() - cached.at < 30_000) {
    return cached.data;
  }

  try {
    const data = await db.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    notifCache.set(userId, { at: Date.now(), data });
    return data;
  } catch {
    return cached?.data || [];
  }
}
