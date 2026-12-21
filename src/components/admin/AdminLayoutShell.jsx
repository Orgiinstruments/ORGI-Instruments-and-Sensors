"use client";

import { usePathname } from 'next/navigation';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';

export default function AdminLayoutShell({ session, initialNotifications, children }) {
  const pathname = usePathname();

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen bg-admin-bg text-admin-text font-sans overflow-hidden">
      <AdminSidebar user={session?.user} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <AdminHeader
          session={session}
          initialNotifications={initialNotifications}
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
