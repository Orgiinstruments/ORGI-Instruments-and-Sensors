import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { db } from '@/lib/db';
import { updateManagedUser, adminResetUserPassword, deleteManagedUser } from '@/app/actions/users';
import { ArrowLeft, KeyRound, Save, Trash2 } from 'lucide-react';

export const metadata = {
  title: 'Edit User | Admin',
};

const field = 'block w-full rounded-md border border-admin-border bg-admin-bg px-3 py-2 text-sm text-admin-heading placeholder:text-admin-muted focus:outline-none focus:border-accent transition-colors';

export default async function EditUserPage({ params, searchParams }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'ADMIN' || session.user.email?.toLowerCase() !== 'jkporgi@gmail.com') {
    redirect('/admin/dashboard');
  }

  const { id } = await params;
  const query = await searchParams;

  const user = await db.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      department: true,
      designation: true,
      emailVerified: true,
      createdAt: true,
    },
  });

  if (!user) notFound();
  const isOwner = user.email.toLowerCase() === 'jkporgi@gmail.com';

  return (
    <div className="max-w-3xl space-y-6 pb-10">
      <Link href="/admin/users" className="inline-flex items-center gap-1.5 text-xs text-admin-muted hover:text-accent transition-colors">
        <ArrowLeft size={13} /> Back to User Access Management
      </Link>

      <div className="pb-3 border-b border-admin-border">
        <p className="text-[10px] font-heading uppercase tracking-[0.22em] text-accent mb-1">Admin User Control</p>
        <h1 className="text-2xl font-heading font-bold text-admin-heading">{user.name || user.email}</h1>
        <p className="text-xs text-admin-muted mt-1">{user.email} · Joined {new Date(user.createdAt).toLocaleDateString('en-IN')}</p>
      </div>

      {query?.saved === '1' && (
        <div className="p-3 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
          User details and role updated successfully.
        </div>
      )}
      {query?.pwSaved === '1' && (
        <div className="p-3 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
          Password reset successfully. The user can now sign in with the new password.
        </div>
      )}
      {query?.pwError === '1' && (
        <div className="p-3 rounded-md bg-red-500/10 border border-red-500/30 text-xs text-red-300">
          Password must be at least 8 characters and both fields must match.
        </div>
      )}

      {/* User Details & Role */}
      <section className="rounded-md bg-admin-surface border border-admin-border overflow-hidden">
        <div className="px-5 py-3 border-b border-admin-border bg-admin-bg/60">
          <h2 className="text-xs font-heading font-bold uppercase tracking-wider text-admin-heading">Profile &amp; Access Role</h2>
        </div>
        <div className="p-5">
          {isOwner ? (
            <p className="text-xs text-admin-muted">
              The primary Administrator account (<strong className="text-admin-heading">jkporgi@gmail.com</strong>) always retains the <strong className="text-accent">ADMIN</strong> role. You can reset its password below.
            </p>
          ) : (
            <form action={updateManagedUser} className="space-y-4">
              <input type="hidden" name="userId" value={user.id} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">Full Name</span>
                  <input name="name" defaultValue={user.name || ''} required className={field} />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">Access Role</span>
                  <select name="role" defaultValue={user.role} className={field}>
                    <option value="STAFF">STAFF (Active)</option>
                    <option value="PENDING">PENDING (Awaiting Approval)</option>
                    <option value="DISABLED">DISABLED (Suspended)</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">Phone</span>
                  <input name="phone" defaultValue={user.phone || ''} placeholder="+91 ..." className={field} />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">Department</span>
                  <input name="department" defaultValue={user.department || ''} placeholder="e.g. Calibration Lab" className={field} />
                </label>
                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">Designation</span>
                  <input name="designation" defaultValue={user.designation || ''} placeholder="e.g. Calibration Engineer" className={field} />
                </label>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-accent hover:bg-accent-hover text-white text-xs font-heading font-semibold uppercase tracking-wider transition-colors"
              >
                <Save size={13} /> Save Changes
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Admin Direct Reset Password */}
      <section className="rounded-md bg-admin-surface border border-admin-border overflow-hidden">
        <div className="px-5 py-3 border-b border-admin-border bg-admin-bg/60">
          <h2 className="text-xs font-heading font-bold uppercase tracking-wider text-admin-heading">Reset Password</h2>
        </div>
        <div className="p-5">
          <form action={adminResetUserPassword} className="space-y-4">
            <input type="hidden" name="userId" value={user.id} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1">
                <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">New Password (min 8 chars)</span>
                <input name="newPassword" type="password" minLength={8} required placeholder="Enter new password" className={field} />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">Confirm New Password</span>
                <input name="confirmPassword" type="password" minLength={8} required placeholder="Re-enter new password" className={field} />
              </label>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-admin-elevated border border-admin-border hover:border-accent/60 text-admin-heading hover:text-accent text-xs font-heading font-semibold uppercase tracking-wider transition-colors"
            >
              <KeyRound size={13} /> Reset User Password
            </button>
          </form>
        </div>
      </section>

      {/* Danger Zone */}
      {!isOwner && (
        <section className="rounded-md bg-red-500/5 border border-red-500/30 p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xs font-heading font-bold uppercase tracking-wider text-red-300">Delete Account</h3>
            <p className="text-xs text-admin-muted mt-0.5">Permanently remove this staff account and revoke access.</p>
          </div>
          <form action={deleteManagedUser}>
            <input type="hidden" name="userId" value={user.id} />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-red-600 hover:bg-red-700 text-white text-xs font-heading font-semibold uppercase tracking-wider transition-colors"
            >
              <Trash2 size={13} /> Delete User
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
