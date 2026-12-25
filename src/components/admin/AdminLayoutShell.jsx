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
    <div className="admin-workspace flex h-screen bg-admin-bg text-admin-text font-sans overflow-hidden print:block print:h-auto print:overflow-visible">
      <div className="contents print:hidden"><AdminSidebar user={session?.user} /></div>
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="print:hidden"><AdminHeader
          session={session}
          initialNotifications={initialNotifications}
        /></div>
        <main className="flex-1 overflow-y-auto p-6 md:p-8 relative print:overflow-visible">
          <div className="relative z-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
