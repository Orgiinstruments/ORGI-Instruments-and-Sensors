import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireOwnerAdminApi } from '@/lib/authGuard';

export async function POST(req, props) {
  const { session, errorResponse } = await requireOwnerAdminApi();
  if (errorResponse) return errorResponse;

  const { id } = await props.params;

  try {
    const user = await db.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    await db.notification.update({
      where: { 
        id,
        userId: user.id 
      },
      data: { read: true }
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
