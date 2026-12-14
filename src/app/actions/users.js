'use server';

import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { revalidatePath } from 'next/cache';

async function assertAuthorizedAdmin() {
  const session = await getServerSession(authOptions);
  if (
    !session?.user ||
    session.user.role !== 'ADMIN' ||
    session.user.email?.toLowerCase() !== 'jkporgi@gmail.com'
  ) {
    throw new Error('Forbidden: Only the authorized administrator can manage staff approvals.');
  }
  return session.user;
}

export async function approveStaffUser(formData) {
  await assertAuthorizedAdmin();
  const userId = formData.get('userId');
  if (!userId || typeof userId !== 'string') return;

  const target = await db.user.findUnique({ where: { id: userId } });
  if (!target || target.email.toLowerCase() === 'jkporgi@gmail.com') return;

  await db.user.update({
    where: { id: userId },
    data: { role: 'STAFF' },
  });
  revalidatePath('/admin/users');
}

export async function rejectStaffUser(formData) {
  await assertAuthorizedAdmin();
  const userId = formData.get('userId');
  if (!userId || typeof userId !== 'string') return;

  const target = await db.user.findUnique({ where: { id: userId } });
  if (!target || target.email.toLowerCase() === 'jkporgi@gmail.com') return;

  await db.user.update({
    where: { id: userId },
    data: { role: 'REJECTED' },
  });
  revalidatePath('/admin/users');
}
