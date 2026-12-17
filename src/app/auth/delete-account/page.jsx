'use client';

import { useState } from 'react';
import { signOut } from 'next-auth/react';
import Link from 'next/link';

export default function DeleteAccountPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDelete = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/delete-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Could not delete account.');
        setLoading(false);
        return;
      }
      await signOut({ callbackUrl: '/auth/login' });
    } catch {
      setError('Network error occurred.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-[#111] border border-white/10 rounded-xl p-8">
        <h1 className="text-xl font-bold mb-2">Delete Your Account</h1>
        <p className="text-sm text-white/60 mb-6">
          This permanently removes your staff or portal account. Enter your password to confirm.
        </p>
        {error && (
          <div className="mb-4 p-3 rounded bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}
        <form onSubmit={handleDelete} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-white/60 mb-2">
              Current Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 rounded bg-black border border-white/15 text-white text-sm"
              placeholder="Enter your password"
            />
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-50"
            >
              {loading ? 'Deleting...' : 'Delete Account'}
            </button>
            <Link
              href="/admin/dashboard"
              className="px-4 py-2.5 rounded border border-white/15 text-sm text-white/70 hover:text-white"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
