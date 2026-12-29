'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, MessageSquare, FileText, Wrench, Package, ClipboardList, Bell, User, Menu, X, Home, LogOut, Shield, Trash2 } from 'lucide-react';

const groups = [
  ['Overview', [['Dashboard', '/staff/dashboard', LayoutDashboard]]],
  ['Planning & Records', [['My Schedule', '/staff/schedule', ClipboardList], ['Service Checklists', '/staff/checklists', ClipboardList], ['Assigned Documents', '/staff/documents', FileText], ['Calibration Records', '/staff/calibration', Wrench], ['My Reports', '/staff/reports', FileText]]],
  ['CRM & Sales', [['Inquiries & Requests', '/staff/inquiries', MessageSquare], ['Customer Follow-ups', '/staff/follow-ups', ClipboardList], ['Quotations', '/staff/quotations', FileText]]],
  ['Operations', [['My Work Orders', '/staff/work-orders', Wrench], ['Service Visits', '/staff/service-visits', Wrench], ['Equipment Lookup', '/staff/equipment', Package], ['Service Reports', '/staff/service-reports', FileText]]],
  ['Procurement', [['My Requisitions', '/staff/requisitions', ClipboardList], ['Create Requisition', '/staff/requisitions/new', ClipboardList], ['Requisition History', '/staff/requisition-history', FileText], ['Parts Inventory', '/staff/parts', Package]]],
  ['Communication', [['My Notifications', '/staff/notifications', Bell], ['Activity History', '/staff/activity', FileText], ['Assigned Tasks', '/staff/tasks', ClipboardList]]],
  ['My Account', [['My Profile', '/staff/profile', User]]],
];

export default function StaffWorkspace({ session, isAdmin, children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="staff-workspace flex h-screen bg-admin-bg text-admin-text font-sans overflow-hidden">
      <button
        type="button"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="md:hidden print:hidden fixed top-3 left-3 z-50 p-2 rounded-md bg-admin-surface border border-admin-border text-admin-heading"
      >
        {open ? <X size={18} /> : <Menu size={18} />}
      </button>

      {open && (
        <div
          className="md:hidden fixed inset-0 z-30 bg-black/70 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
      )}

      <aside className={`${open ? 'flex' : 'hidden'} md:flex print:hidden fixed md:sticky top-0 z-40 h-screen w-64 shrink-0 flex-col bg-admin-surface border-r border-admin-border`}>
        <div className="p-4 pl-14 md:pl-4 border-b border-admin-border">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
            <p className="font-heading font-bold text-sm text-admin-heading tracking-wide">ORGI STAFF</p>
          </div>
          <p className="text-xs text-admin-muted truncate mt-1">{session?.user?.name || session?.user?.email}</p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {groups.map(([label, links]) => (
            <div key={label}>
              <p className="px-2.5 mb-1.5 text-[10px] font-heading uppercase tracking-widest text-admin-muted">{label}</p>
              <div className="space-y-0.5">
                {links.map(([name, href, Icon]) => {
                  const active = pathname === href;
                  return (
                    <Link
                      key={href}
                      href={href}
                      prefetch={false}
                      onClick={() => setOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center gap-3 px-2.5 py-2 rounded-md text-xs font-medium transition-colors ${
                        active
                          ? 'bg-admin-elevated text-admin-heading border border-admin-border'
                          : 'text-admin-text hover:bg-admin-elevated/60 hover:text-admin-heading border border-transparent'
                      }`}
                    >
                      <Icon size={15} className={active ? 'text-accent shrink-0' : 'text-admin-muted shrink-0'} />
                      <span className="truncate">{name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-admin-border space-y-1">
          {isAdmin && (
            <Link href="/admin/dashboard" className="flex items-center gap-3 px-2.5 py-2 rounded-md text-amber-300 hover:bg-admin-elevated text-xs font-medium transition-colors">
              <Shield size={15} />Admin Panel
            </Link>
          )}
          <Link href="/" className="flex items-center gap-3 px-2.5 py-2 rounded-md text-admin-text hover:text-admin-heading hover:bg-admin-elevated text-xs transition-colors">
            <Home size={15} />View Website
          </Link>
          {!isAdmin && (
            <Link href="/auth/delete-account" className="flex items-center gap-3 px-2.5 py-2 rounded-md text-amber-400/90 hover:bg-admin-elevated text-xs transition-colors">
              <Trash2 size={15} />Delete Account
            </Link>
          )}
          <Link href="/auth/signout" className="flex items-center gap-3 px-2.5 py-2 rounded-md text-red-400 hover:bg-red-500/10 text-xs font-medium transition-colors">
            <LogOut size={15} />Sign Out
          </Link>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="px-4 pl-16 md:px-8 py-4 border-b border-admin-border bg-admin-surface flex items-center justify-between print:hidden shrink-0">
          <div>
            <h1 className="text-base font-heading font-semibold text-admin-heading">Staff Workspace</h1>
            <p className="text-xs text-admin-muted">{session?.user?.name || session?.user?.email}</p>
          </div>
          <Link
            href="/staff/notifications"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-admin-border bg-admin-bg text-xs text-admin-text hover:text-admin-heading hover:border-admin-muted transition-colors"
          >
            <Bell size={13} className="text-accent" />
            <span className="hidden sm:inline">Notifications</span>
          </Link>
        </header>
        <main className="flex-1 overflow-y-auto p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
