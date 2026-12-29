import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { createStaffUser } from '@/app/actions/users';
import { ArrowLeft, UserPlus } from 'lucide-react';

export const metadata = {
  title: 'Create Staff User | Admin',
};

const field = 'block w-full rounded-md border border-admin-border bg-admin-bg px-3 py-2 text-sm text-admin-heading placeholder:text-admin-muted focus:outline-none focus:border-accent transition-colors';

export default async function NewUserPage({ searchParams }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'ADMIN' || session.user.email?.toLowerCase() !== 'jkporgi@gmail.com') {
    redirect('/admin/dashboard');
  }

  const query = await searchParams;

  return (
    <div className="max-w-2xl space-y-6 pb-10">
      <Link href="/admin/users" className="inline-flex items-center gap-1.5 text-xs text-admin-muted hover:text-accent transition-colors">
        <ArrowLeft size={13} /> Back to User Access Management
      </Link>

      <div className="pb-3 border-b border-admin-border">
        <p className="text-[10px] font-heading uppercase tracking-[0.22em] text-accent mb-1">Admin User Control</p>
        <h1 className="text-2xl font-heading font-bold text-admin-heading">Create New Staff Account</h1>
        <p className="text-xs text-admin-muted mt-1">Staff accounts created by Admin are approved and verified immediately.</p>
      </div>

      {query?.error === 'exists' && (
        <div className="p-3 rounded-md bg-red-500/10 border border-red-500/30 text-xs text-red-300">
          An account with that email already exists.
        </div>
      )}
      {query?.error === 'invalid' && (
        <div className="p-3 rounded-md bg-red-500/10 border border-red-500/30 text-xs text-red-300">
          Please enter a valid name, email, and password (minimum 8 characters).
        </div>
      )}

      <div className="p-6 rounded-md bg-admin-surface border border-admin-border">
        <form action={createStaffUser} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">Full Name</span>
              <input name="name" required placeholder="e.g. Karthik S" className={field} />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">Email Address</span>
              <input name="email" type="email" required placeholder="staff@company.com" className={field} />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">Temporary Password (min 8 chars)</span>
              <input name="password" type="password" minLength={8} required placeholder="Enter password" className={field} />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">Phone</span>
              <input name="phone" placeholder="+91 ..." className={field} />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">Department</span>
              <input name="department" placeholder="e.g. Calibration Lab" className={field} />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">Designation</span>
              <input name="designation" placeholder="e.g. Engineer" className={field} />
            </label>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-accent hover:bg-accent-hover text-white text-xs font-heading font-semibold uppercase tracking-wider transition-colors"
          >
            <UserPlus size={14} /> Create Staff Account
          </button>
        </form>
      </div>
    </div>
  );
}
