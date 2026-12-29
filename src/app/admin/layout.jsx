import AdminLayoutShell from '@/components/admin/AdminLayoutShell';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { isOwnerAdminUser } from '@/lib/authGuard';
import { getCachedAdminNotifications } from '@/lib/adminNotifications';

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

  // Fetch notifications for the header (cached 30s per user to keep tab switches fast)
  const notifications = await getCachedAdminNotifications(session.user.id);

  return (
    <AdminLayoutShell session={session} initialNotifications={notifications}>
      {children}
    </AdminLayoutShell>
  );
}
