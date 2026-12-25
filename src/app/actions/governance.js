'use server';

import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { revalidatePath } from 'next/cache';

async function requireGovernanceSession(adminOnly = false) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !['ADMIN', 'STAFF'].includes(session.user.role)) {
    throw new Error('Unauthorized: Requires approved ADMIN or STAFF session.');
  }
  if (adminOnly && (session.user.role !== 'ADMIN' || session.user.email?.toLowerCase() !== 'jkporgi@gmail.com')) {
    throw new Error('Forbidden: Only the authorized ADMIN can perform this action.');
  }
  return session.user;
}

export async function markNotificationRead(formData) {
  await requireGovernanceSession(false);
  const id = formData.get('id')?.toString();
  if (!id) return;
  await db.notification.update({ where: { id }, data: { read: true } });
  revalidatePath('/admin/notifications');
}
