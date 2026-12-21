import AdminLayoutShell from '@/components/admin/AdminLayoutShell';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { db } from '@/lib/db';
import { isOwnerAdminUser } from '@/lib/authGuard';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin Dashboard | ORGI',
  robots: 'noindex, nofollow',
};

export default async function AdminLayout({ children }) {
  const hdrs = await headers();
  const pathname = hdrs.get('x-pathname') || '';
  const isLoginPage = pathname === '/admin/login';

  // ALWAYS render /admin/login directly without calling getServerSession or redirecting
  if (isLoginPage) {
    return <>{children}</>;
  }

  const session = await getServerSession(authOptions);

  // Only redirect from layout when pathname is known and is NOT /admin/login
  // (src/proxy.js already enforces auth/role redirects on every non-login /admin/* route,
  // and AdminLayoutShell guarantees /admin/login never renders the sidebar/header).
  if (!session?.user) {
    if (pathname) {
      redirect('/admin/login');
    }
    return <AdminLayoutShell session={null} initialNotifications={[]}>{children}</AdminLayoutShell>;
  }

  // Strict single-admin guard: ONLY jkporgi@gmail.com (ADMIN) may enter /admin
  if (!isOwnerAdminUser(session.user)) {
    if (pathname) {
      redirect(session.user.role === 'CUSTOMER' ? '/portal' : '/staff/dashboard');
    }
    return <AdminLayoutShell session={session} initialNotifications={[]}>{children}</AdminLayoutShell>;
  }

  // Fetch notifications for the header
  let notifications = [];
  try {
    notifications = await db.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  } catch {
    // Notification table may not exist yet; fail gracefully
  }

  return (
    <AdminLayoutShell session={session} initialNotifications={notifications}>
      {children}
    </AdminLayoutShell>
  );
}
