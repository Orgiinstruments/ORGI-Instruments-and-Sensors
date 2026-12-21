import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';

export const OWNER_ADMIN_EMAIL = 'jkporgi@gmail.com';

export function isOwnerAdminUser(user) {
  return Boolean(
    user &&
    user.role === 'ADMIN' &&
    typeof user.email === 'string' &&
    user.email.trim().toLowerCase() === OWNER_ADMIN_EMAIL
  );
}

export function isApprovedStaffUser(user) {
  return Boolean(user && user.role === 'STAFF');
}

/**
 * Server Component guard: allows ONLY the predefined Admin (jkporgi@gmail.com).
 * Redirects unauthenticated users to /admin/login and staff to /staff/dashboard.
 */
export async function requireOwnerAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/admin/login');
  }
  if (!isOwnerAdminUser(session.user)) {
    redirect(session.user.role === 'CUSTOMER' ? '/portal' : '/staff/dashboard');
  }
  return session;
}

/**
 * API Route guard: returns { session, errorResponse }.
 * Allows ONLY the predefined Admin (jkporgi@gmail.com).
 */
export async function requireOwnerAdminApi() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return {
      session: null,
      errorResponse: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }
  if (!isOwnerAdminUser(session.user)) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: 'Forbidden: Administrator access required.' },
        { status: 403 }
      ),
    };
  }
  return { session, errorResponse: null };
}
