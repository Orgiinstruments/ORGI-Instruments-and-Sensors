import { NextResponse } from 'next/server';
import { requireOwnerAdminApi } from '@/lib/authGuard';
import { db } from '@/lib/db';

export async function GET() {
  const { session, errorResponse } = await requireOwnerAdminApi();
  if (errorResponse) return errorResponse;

  const notifications = await db.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 25,
  });

  const unreadCount = notifications.filter((n) => !n.read).length;
  return NextResponse.json({ notifications, unreadCount });
}
