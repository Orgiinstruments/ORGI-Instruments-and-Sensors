import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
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

  const session = await getServerSession(authOptions);

  // ALWAYS render /admin/login directly without redirecting back into the dashboard
  if (isLoginPage) {
    return <>{children}</>;
  }

  // Block ALL other /admin/* pages if not signed in
  if (!session?.user) {
    redirect('/admin/login');
  }

  // Strict single-admin guard: ONLY jkporgi@gmail.com (ADMIN) may enter /admin
  if (!isOwnerAdminUser(session.user)) {
    redirect(session.user.role === 'CUSTOMER' ? '/portal' : '/staff/dashboard');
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
    <div className="flex h-screen bg-admin-bg text-admin-text font-sans overflow-hidden">
      {/* Sidebar */}
      <AdminSidebar user={session.user} />

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <AdminHeader
          session={session}
          initialNotifications={notifications}
        />
        <main className="flex-1 overflow-y-auto p-6 md:p-8 relative">
          <div className="relative z-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
