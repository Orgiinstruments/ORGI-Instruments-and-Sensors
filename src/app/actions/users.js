'use server';

import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { publishBusinessEvent } from '@/lib/automation/eventBus';

const ALLOWED_MANAGED_ROLES = ['STAFF', 'PENDING', 'REJECTED', 'DISABLED'];

async function assertAuthorizedAdmin() {
  const session = await getServerSession(authOptions);
  if (
    !session?.user ||
    session.user.role !== 'ADMIN' ||
    session.user.email?.toLowerCase() !== 'jkporgi@gmail.com'
  ) {
    throw new Error('Forbidden: Only the authorized administrator can manage users.');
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
    data: {
      role: 'STAFF',
      emailVerified: target.emailVerified || new Date(),
    },
  });
  await publishBusinessEvent({
    eventName: 'STAFF_APPROVED',
    module: 'AUTH',
    actorId: 'ADMIN',
    entityType: 'User',
    entityId: userId,
    summary: `Staff account approved for ${target.name || target.email} (${target.email}).`,
  });
  revalidatePath('/admin/users');
  revalidatePath('/admin/approvals');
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
  await publishBusinessEvent({
    eventName: 'STAFF_REJECTED',
    module: 'AUTH',
    actorId: 'ADMIN',
    entityType: 'User',
    entityId: userId,
    severity: 'WARNING',
    summary: `Staff registration rejected for ${target.name || target.email} (${target.email}).`,
  });
  revalidatePath('/admin/users');
  revalidatePath('/admin/approvals');
}

export async function updateManagedUser(formData) {
  await assertAuthorizedAdmin();
  const userId = String(formData.get('userId') || '');
  const name = String(formData.get('name') || '').trim();
  const phone = String(formData.get('phone') || '').trim();
  const department = String(formData.get('department') || '').trim();
  const designation = String(formData.get('designation') || '').trim();
  const requestedRole = String(formData.get('role') || 'STAFF').toUpperCase();

  if (!userId || !name) return;

  const target = await db.user.findUnique({ where: { id: userId } });
  if (!target || target.email.toLowerCase() === 'jkporgi@gmail.com') return;

  const role = ALLOWED_MANAGED_ROLES.includes(requestedRole) ? requestedRole : target.role;

  await db.user.update({
    where: { id: userId },
    data: {
      name,
      phone: phone || null,
      department: department || null,
      designation: designation || null,
      role,
      ...(role === 'STAFF' && !target.emailVerified ? { emailVerified: new Date() } : {}),
    },
  });

  revalidatePath('/admin/users');
  revalidatePath(`/admin/users/${userId}/edit`);
  redirect(`/admin/users/${userId}/edit?saved=1`);
}

export async function adminResetUserPassword(formData) {
  await assertAuthorizedAdmin();
  const userId = String(formData.get('userId') || '');
  const newPassword = String(formData.get('newPassword') || '');
  const confirmPassword = String(formData.get('confirmPassword') || '');

  if (!userId || newPassword.length < 8 || newPassword !== confirmPassword) {
    redirect(`/admin/users/${userId}/edit?pwError=1`);
  }

  const target = await db.user.findUnique({ where: { id: userId } });
  if (!target) return;

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await db.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });

  revalidatePath(`/admin/users/${userId}/edit`);
  redirect(`/admin/users/${userId}/edit?pwSaved=1`);
}

export async function createStaffUser(formData) {
  await assertAuthorizedAdmin();
  const name = String(formData.get('name') || '').trim();
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');
  const department = String(formData.get('department') || '').trim();
  const designation = String(formData.get('designation') || '').trim();
  const phone = String(formData.get('phone') || '').trim();

  if (!name || !email || password.length < 8 || email === 'jkporgi@gmail.com') {
    redirect('/admin/users/new?error=invalid');
  }

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    redirect('/admin/users/new?error=exists');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  await db.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: 'STAFF',
      emailVerified: new Date(),
      department: department || null,
      designation: designation || null,
      phone: phone || null,
    },
  });

  revalidatePath('/admin/users');
  redirect('/admin/users');
}

export async function deleteManagedUser(formData) {
  await assertAuthorizedAdmin();
  const userId = String(formData.get('userId') || '');
  if (!userId) return;

  const target = await db.user.findUnique({ where: { id: userId } });
  if (!target || target.email.toLowerCase() === 'jkporgi@gmail.com') return;

  await db.user.delete({ where: { id: userId } });
  revalidatePath('/admin/users');
  redirect('/admin/users');
}
