import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, LogOut, Trash2, Home, Shield } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Staff Dashboard | ORGI Instruments & Sensors',
  robots: 'noindex, nofollow',
};

export default async function StaffLayout({ children }) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect('/staff/login?callbackUrl=/staff/dashboard');
  }

  if (session.user.role === 'CUSTOMER') {
    redirect('/portal');
  }

  const isAdmin =
    session.user.role === 'ADMIN' &&
    session.user.email?.toLowerCase() === 'jkporgi@gmail.com';

  return (
    <div className="min-h-screen bg-[#0a0f1c] text-white font-sans flex flex-col md:flex-row">
      {/* Staff Sidebar */}
      <aside className="w-full md:w-64 shrink-0 bg-[#0d1424] border-b md:border-b-0 md:border-r border-white/10 flex flex-col justify-between">
        <div>
          <div className="p-5 border-b border-white/10 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
              <Shield size={18} />
            </div>
            <div>
              <div className="font-heading text-sm font-bold tracking-wider">ORGI STAFF</div>
              <div className="text-[11px] text-white/50 truncate max-w-[160px]">{session.user.email}</div>
            </div>
          </div>

          <nav className="p-3 space-y-1">
            <Link
              href="/staff/dashboard"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg bg-white/5 text-white text-sm font-medium hover:bg-white/10 transition-colors"
            >
              <LayoutDashboard size={16} className="text-cyan-400" />
              Staff Dashboard
            </Link>

            {isAdmin && (
              <Link
                href="/admin/dashboard"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-amber-300 text-sm font-medium hover:bg-amber-500/10 transition-colors"
              >
                <Shield size={16} />
                Admin Panel
              </Link>
            )}

            <Link
              href="/"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-white/70 text-sm hover:bg-white/5 hover:text-white transition-colors"
            >
              <Home size={16} />
              View Website
            </Link>
          </nav>
        </div>

        <div className="p-3 border-t border-white/10 space-y-1">
          {!isAdmin && (
            <Link
              href="/auth/delete-account"
              className="flex items-center gap-3 px-3.5 py-2 rounded-lg text-amber-300/90 text-xs font-medium hover:bg-amber-500/10 transition-colors"
            >
              <Trash2 size={14} />
              Delete Account
            </Link>
          )}
          <Link
            href="/auth/signout"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-red-400 text-sm font-medium hover:bg-red-500/10 transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="px-6 py-4 border-b border-white/10 bg-[#0d1424]/70 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-heading font-semibold text-white">Staff Workspace</h1>
            <p className="text-xs text-white/50">
              Signed in as {session.user.name || session.user.email} &middot; Role: {isAdmin ? 'ADMIN' : 'STAFF'}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
            {isAdmin ? 'ADMIN' : 'STAFF'}
          </span>
        </header>

        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
