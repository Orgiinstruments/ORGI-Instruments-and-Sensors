import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Plus, Edit, Trash2, Shield, User as UserIcon } from 'lucide-react';
import { approveStaffUser, rejectStaffUser, deleteManagedUser } from '@/app/actions/users';
import ChangePasswordForm from '@/components/auth/ChangePasswordForm';

export const metadata = {
  title: 'Staff & User Management | Admin',
};

export default async function AdminUsersPage() {
  const session = await getServerSession(authOptions);
  
  // Protect this specific route for the single authorized ADMIN only
  if (
    !session ||
    session.user.role !== 'ADMIN' ||
    session.user.email?.toLowerCase() !== 'jkporgi@gmail.com'
  ) {
    redirect('/admin/dashboard');
  }

  const users = await db.user.findMany({
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-admin-heading">User Access Management</h1>
          <p className="text-admin-muted text-sm mt-1">Manage admin roles and portal access.</p>
        </div>
        <Link href="/admin/users/new" className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-md flex items-center gap-2 text-xs font-heading font-semibold uppercase tracking-wider transition-colors">
          <Plus size={16} />
          New User
        </Link>
      </div>

      <div className="bg-admin-surface rounded-lg shadow-sm border border-admin-border overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-admin-elevated border-b border-admin-border">
              <th className="py-3 px-6 text-xs font-semibold text-admin-muted uppercase tracking-wider">Name / Email</th>
              <th className="py-3 px-6 text-xs font-semibold text-admin-muted uppercase tracking-wider">Role</th>
              <th className="py-3 px-6 text-xs font-semibold text-admin-muted uppercase tracking-wider">Joined</th>
              <th className="py-3 px-6 text-xs font-semibold text-admin-muted uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-border/50">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-admin-elevated transition-colors">
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-admin-elevated flex items-center justify-center text-admin-muted">
                      <UserIcon size={20} />
                    </div>
                    <div>
                      <p className="font-medium text-admin-heading">{user.name || 'Admin User'}</p>
                      <p className="text-xs text-admin-muted">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <span className={`px-2.5 py-1 text-xs font-medium rounded-full flex items-center gap-1 w-max ${
                    user.role === 'ADMIN' ? 'bg-blue-100 text-blue-800' :
                    'bg-admin-elevated text-admin-text'
                  }`}>
                    {user.role === 'ADMIN' && <Shield size={12} />}
                    {user.role}
                  </span>
                </td>
                <td className="py-4 px-6 text-sm text-admin-muted">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td className="py-4 px-6 text-right">
                  {session.user.email !== user.email && (
                    <div className="flex items-center justify-end gap-2">
                      {user.role === 'PENDING' && (
                        <>
                          <form action={approveStaffUser}>
                            <input type="hidden" name="userId" value={user.id} />
                            <button
                              type="submit"
                              className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                            >
                              APPROVE
                            </button>
                          </form>
                          <form action={rejectStaffUser}>
                            <input type="hidden" name="userId" value={user.id} />
                            <button
                              type="submit"
                              className="px-3 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
                            >
                              REJECT
                            </button>
                          </form>
                        </>
                      )}
                      <Link href={`/admin/users/${user.id}/edit`} className="text-accent hover:text-accent-hover transition-colors ml-1" title="Edit user / Reset password">
                        <Edit size={16} />
                      </Link>
                      <form action={deleteManagedUser}>
                        <input type="hidden" name="userId" value={user.id} />
                        <button type="submit" className="text-red-500 hover:text-red-400 transition-colors" title="Delete user">
                          <Trash2 size={16} />
                        </button>
                      </form>
                    </div>
                  )}
                  {session.user.email === user.email && (
                    <span className="text-xs text-gray-400 italic">Current User</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Admin Change / Reset Password */}
      <div className="mt-8 bg-admin-surface rounded-md border border-admin-border overflow-hidden max-w-2xl">
        <div className="px-6 py-3.5 border-b border-admin-border bg-admin-bg/60">
          <h2 className="text-xs font-heading font-bold uppercase tracking-wider text-admin-heading">
            Change My Administrator Password ({session.user.email})
          </h2>
        </div>
        <div className="p-6">
          <ChangePasswordForm />
        </div>
      </div>
    </div>
  );
}
