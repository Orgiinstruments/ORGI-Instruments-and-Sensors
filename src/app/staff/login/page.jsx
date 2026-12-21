"use client";

import { useState, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Lock, Mail, AlertCircle, ArrowRight, Eye, EyeOff, Users } from 'lucide-react';

function StaffLoginForm() {
  const searchParams = useSearchParams();
  const [error, setError] = useState(() => {
    const err = searchParams.get('error');
    if (!err) return '';
    return err === 'CredentialsSignin'
      ? 'Invalid staff credentials. Please check your email and password.'
      : err;
  });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const infoMessage =
    searchParams.get('verified') === 'true'
      ? 'Email verified! Once approved by the administrator (jkporgi@gmail.com), you can sign in below.'
      : searchParams.get('reset') === 'success'
        ? 'Password updated successfully! Please sign in with your new password.'
        : '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const fd = new FormData(e.target);
    const email = String(fd.get('email') || '').trim().toLowerCase();
    const password = String(fd.get('password') || '');

    if (!email || !password) {
      setError('Please enter your staff email and password.');
      setLoading(false);
      return;
    }

    if (email === 'jkporgi@gmail.com') {
      setError('Administrator accounts must sign in through the Administrator Login portal.');
      setLoading(false);
      return;
    }

    try {
      const res = await signIn('credentials', {
        redirect: false,
        email,
        password,
        portalType: 'staff',
      });

      if (!res || res.error) {
        setError(
          !res?.error || res.error === 'CredentialsSignin'
            ? 'Invalid staff email or password. If you do not have an approved account, please create one and wait for Admin approval.'
            : res.error
        );
        setLoading(false);
        return;
      }

      window.location.assign('/staff/dashboard');
    } catch {
      setError('A network error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-[11px] font-semibold uppercase tracking-widest mb-4">
          <Users size={13} /> Company Staff Portal
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight mb-2">
          Staff Sign In
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Sign in with your Admin-approved ORGI staff account.
        </p>
      </div>

      {infoMessage && !error && (
        <div role="status" className="mb-5 p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
          <p className="text-xs text-emerald-300 leading-relaxed">{infoMessage}</p>
        </div>
      )}

      {error && (
        <div role="alert" className="mb-5 p-3.5 rounded-lg bg-red-500/10 border border-red-500/30 flex items-start gap-2.5">
          <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
          <p className="text-xs text-red-300 leading-relaxed">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate autoComplete="off" className="space-y-4">
        <div>
          <label htmlFor="staff-email" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Staff Email Address
          </label>
          <div className="relative">
            <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              id="staff-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="name@company.com"
              className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#070b14] border border-white/15 text-white text-sm focus:outline-none focus:border-cyan-400/60"
            />
          </div>
        </div>

        <div>
          <label htmlFor="staff-password" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Password
          </label>
          <div className="relative">
            <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              id="staff-password"
              name="password"
              type={showPw ? 'text' : 'password'}
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              className="w-full pl-10 pr-12 py-3 rounded-lg bg-[#070b14] border border-white/15 text-white text-sm focus:outline-none focus:border-cyan-400/60"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white"
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <Link href="/auth/forgot-password" className="text-xs text-slate-400 hover:text-white transition-colors">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-cyan-400 text-black font-semibold text-sm hover:bg-cyan-300 transition-colors disabled:opacity-60"
        >
          <span>{loading ? 'Signing In...' : 'Sign In to Staff Portal'}</span>
          {!loading && <ArrowRight size={15} />}
        </button>
      </form>

      <div className="mt-7 pt-5 border-t border-white/10 text-center space-y-3">
        <div>
          <Link
            href="/auth/register"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-white/15 bg-white/5 text-white text-xs font-semibold uppercase tracking-wider hover:bg-white/10 transition-colors"
          >
            Create New Staff Account
          </Link>
          <p className="text-[11px] text-slate-500 mt-2">
            New staff accounts require Administrator (jkporgi@gmail.com) approval before login.
          </p>
        </div>
        <Link href="/admin/login" className="inline-block text-xs text-amber-300/90 hover:text-amber-300 font-medium">
          Administrator? Go to Admin Login →
        </Link>
      </div>
    </div>
  );
}

export default function StaffLoginPage() {
  return (
    <div className="min-h-screen bg-[#070b14] text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl p-8 bg-[#0c1322] border border-white/10 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
            <ArrowRight size={13} className="rotate-180" /> Website
          </Link>
          <div className="flex items-center gap-2.5">
            <Image src="/images/orgi-logo.jpg" alt="ORGI" width={36} height={36} className="rounded-lg bg-white p-0.5" unoptimized />
            <span className="font-heading font-bold tracking-widest text-sm text-white">ORGI</span>
          </div>
        </div>
        <Suspense fallback={<div className="text-slate-400 text-sm text-center py-8">Loading...</div>}>
          <StaffLoginForm />
        </Suspense>
      </div>
    </div>
  );
}
