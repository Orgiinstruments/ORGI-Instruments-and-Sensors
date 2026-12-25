'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, MessageSquare, FileText, Wrench, Package, ClipboardList, Bell, User, Menu, X, Home, LogOut, Shield, Trash2 } from 'lucide-react';

const groups = [
  ['Overview', [['Dashboard', '/staff/dashboard', LayoutDashboard]]],
  ['Planning & Records', [['My Schedule', '/staff/schedule', ClipboardList], ['Service Checklists', '/staff/checklists', ClipboardList], ['Assigned Documents', '/staff/documents', FileText], ['Calibration Records', '/staff/calibration', Wrench], ['My Reports', '/staff/reports', FileText]]],
  ['CRM & Sales', [['My Inquiries', '/staff/inquiries', MessageSquare], ['Customer Follow-ups', '/staff/follow-ups', ClipboardList], ['Quotations', '/staff/quotations', FileText]]],
  ['Operations', [['My Work Orders', '/staff/work-orders', Wrench], ['Service Visits', '/staff/service-visits', Wrench], ['Equipment Lookup', '/staff/equipment', Package], ['Service Reports', '/staff/service-reports', FileText]]],
  ['Procurement', [['My Requisitions', '/staff/requisitions', ClipboardList], ['Create Requisition', '/staff/requisitions/new', ClipboardList], ['Requisition History', '/staff/requisition-history', FileText], ['Parts Inventory', '/staff/parts', Package]]],
  ['Communication', [['My Notifications', '/staff/notifications', Bell], ['Activity History', '/staff/activity', FileText], ['Assigned Tasks', '/staff/tasks', ClipboardList]]],
  ['My Account', [['My Profile', '/staff/profile', User]]],
];

export default function StaffWorkspace({ session, isAdmin, children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <div className="staff-workspace min-h-screen bg-[#0a0f1c] text-white flex">
      <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)} className="md:hidden print:hidden fixed top-3 left-3 z-50 p-2 rounded bg-[#0d1424] border border-white/20">{open ? <X size={18} /> : <Menu size={18} />}</button>
      {open && <div className="md:hidden fixed inset-0 z-30 bg-black/60" onClick={() => setOpen(false)} />}
      <aside className={`${open ? 'flex' : 'hidden'} md:flex print:hidden fixed md:sticky top-0 z-40 h-screen w-64 shrink-0 flex-col bg-[#0d1424] border-r border-white/10`}>
        <div className="p-4 pl-14 md:pl-4 border-b border-white/10">
          <p className="font-heading font-bold text-sm">ORGI STAFF</p>
          <p className="text-xs text-white/50 truncate">{session?.user?.name || session?.user?.email}</p>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
          {groups.map(([label, links]) => <div key={label}>
            <p className="px-2 mb-1 text-[10px] uppercase tracking-widest text-white/45">{label}</p>
            {links.map(([name, href, Icon]) => <Link key={href} href={href} prefetch={false} onClick={() => setOpen(false)} aria-current={pathname === href ? 'page' : undefined} className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm ${pathname === href ? 'bg-cyan-400/15 text-cyan-200' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}><Icon size={15} />{name}</Link>)}
          </div>)}
        </nav>
        <div className="p-3 border-t border-white/10 space-y-1">
          {isAdmin && <Link href="/admin/dashboard" className="flex items-center gap-3 px-3 py-2 text-amber-300 text-sm"><Shield size={15} />Admin Panel</Link>}
          <Link href="/" className="flex items-center gap-3 px-3 py-2 text-white/70 text-sm"><Home size={15} />View Website</Link>
          {!isAdmin && <Link href="/auth/delete-account" className="flex items-center gap-3 px-3 py-2 text-amber-300 text-xs"><Trash2 size={15} />Delete Account</Link>}
          <Link href="/auth/signout" className="flex items-center gap-3 px-3 py-2 text-red-300 text-sm"><LogOut size={15} />Sign Out</Link>
        </div>
      </aside>
      <div className="flex-1 min-w-0">
        <header className="px-4 pl-16 md:px-6 py-4 border-b border-white/10 bg-[#0d1424] print:hidden">
          <h1 className="text-lg font-heading font-semibold">Staff Workspace</h1>
          <p className="text-xs text-white/50">{session?.user?.name || session?.user?.email}</p>
        </header>
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
