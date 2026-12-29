'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';

const inputClass = 'block w-full rounded-md border border-admin-border bg-admin-bg pl-3 pr-10 py-2 text-sm text-admin-heading placeholder:text-admin-muted focus:outline-none focus:border-accent transition-colors';

function PasswordField({ id, label, value, onChange, show, onToggle, placeholder }) {
  return (
    <label htmlFor={id} className="block space-y-1">
      <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">{label}</span>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          required
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete="off"
          className={inputClass}
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-admin-muted hover:text-admin-heading p-1"
        >
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
    </label>
  );
}

export default function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    if (newPassword !== confirmPassword) {
      setStatus({ type: 'error', message: 'New passwords do not match.' });
      return;
    }
    if (newPassword.length < 8) {
      setStatus({ type: 'error', message: 'New password must be at least 8 characters.' });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: 'error', message: data.message || 'Failed to change password.' });
      } else {
        setStatus({ type: 'success', message: data.message || 'Password updated successfully.' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch {
      setStatus({ type: 'error', message: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {status.message && (
        <div
          role="alert"
          className={`p-3 rounded-md border text-xs flex items-start gap-2 ${
            status.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          {status.type === 'success' ? <CheckCircle2 size={15} className="shrink-0 mt-0.5" /> : <AlertCircle size={15} className="shrink-0 mt-0.5" />}
          <span>{status.message}</span>
        </div>
      )}

      <PasswordField
        id="current-pw"
        label="Current Password"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
        show={showCurrent}
        onToggle={() => setShowCurrent((v) => !v)}
        placeholder="Enter current password"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <PasswordField
          id="new-pw"
          label="New Password (min 8 chars)"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          show={showNew}
          onToggle={() => setShowNew((v) => !v)}
          placeholder="Enter new password"
        />
        <PasswordField
          id="confirm-pw"
          label="Confirm New Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          show={showConfirm}
          onToggle={() => setShowConfirm((v) => !v)}
          placeholder="Re-enter new password"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-accent hover:bg-accent-hover text-white text-xs font-heading font-semibold uppercase tracking-wider transition-colors disabled:opacity-60"
        >
          <Lock size={13} />
          {loading ? 'Updating...' : 'Update Password'}
        </button>

        <Link href="/auth/forgot-password" className="text-xs text-admin-muted hover:text-accent transition-colors">
          Forgot current password? Reset via Email →
        </Link>
      </div>
    </form>
  );
}
