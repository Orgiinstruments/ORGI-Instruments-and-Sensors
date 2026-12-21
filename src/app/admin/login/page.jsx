"use client";

import { useState, useEffect, useRef, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Lock, Mail, AlertCircle, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';

const BG = '#070b14';
const CARD = '#0c1322';
const BORDER = 'rgba(255,255,255,0.1)';
const TEXT = '#f8fafc';
const MUTED = '#94a3b8';

function AdminLoginForm() {
  const searchParams = useSearchParams();
  const [error, setError] = useState(() => {
    const err = searchParams.get('error');
    if (!err) return '';
    return err === 'CredentialsSignin'
      ? 'Invalid administrator credentials.'
      : err;
  });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const emailRef = useRef(null);

  useEffect(() => {
    if (emailRef.current && !emailRef.current.value) {
      emailRef.current.value = 'jkporgi@gmail.com';
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const fd = new FormData(e.target);
    const email = String(fd.get('email') || '').trim().toLowerCase();
    const password = String(fd.get('password') || '');

    if (email !== 'jkporgi@gmail.com') {
      setError('Only the authorized administrator email (jkporgi@gmail.com) can sign in here.');
      setLoading(false);
      return;
    }

    if (!password) {
      setError('Please enter your administrator password.');
      setLoading(false);
      return;
    }

    try {
      const res = await signIn('credentials', {
        redirect: false,
        email,
        password,
        portalType: 'admin',
      });

      if (!res || res.error) {
        setError(
          !res?.error || res.error === 'CredentialsSignin'
            ? 'Invalid administrator email or password.'
            : res.error
        );
        setLoading(false);
        return;
      }

      window.location.assign('/admin/dashboard');
    } catch {
      setError('A network error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div style={{ width: '100%', maxWidth: '400px' }}>
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-[11px] font-semibold uppercase tracking-widest mb-4">
          <ShieldCheck size={13} /> Restricted Owner Access
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight mb-2">
          Administrator Login
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Authorized exclusively for the predefined ORGI owner account.
        </p>
      </div>

      {error && (
        <div role="alert" className="mb-5 p-3.5 rounded-lg bg-red-500/10 border border-red-500/30 flex items-start gap-2.5">
          <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
          <p className="text-xs text-red-300 leading-relaxed">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate autoComplete="off" className="space-y-4">
        <div>
          <label htmlFor="admin-email" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Administrator Email
          </label>
          <div className="relative">
            <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              ref={emailRef}
              id="admin-email"
              name="email"
              type="email"
              required
              defaultValue="jkporgi@gmail.com"
              placeholder="jkporgi@gmail.com"
              className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#070b14] border border-white/15 text-white text-sm focus:outline-none focus:border-amber-400/60"
            />
          </div>
        </div>

        <div>
          <label htmlFor="admin-password" className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Password
          </label>
          <div className="relative">
            <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              id="admin-password"
              name="password"
              type={showPw ? 'text' : 'password'}
              required
              autoComplete="current-password"
              placeholder="Enter administrator password"
              className="w-full pl-10 pr-12 py-3 rounded-lg bg-[#070b14] border border-white/15 text-white text-sm focus:outline-none focus:border-amber-400/60"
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
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-white text-black font-semibold text-sm hover:bg-amber-300 transition-colors disabled:opacity-60"
        >
          <span>{loading ? 'Verifying...' : 'Sign In as Administrator'}</span>
          {!loading && <ArrowRight size={15} />}
        </button>
      </form>

      <div className="mt-7 pt-5 border-t border-white/10 text-center space-y-2">
        <p className="text-xs text-slate-500">
          Public registration is disabled for the Administrator portal.
        </p>
        <Link href="/staff/login" className="inline-block text-xs text-cyan-400 hover:text-cyan-300 font-medium">
          Company staff member? Go to Staff Login →
        </Link>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div style={{ minHeight: '100vh', background: BG, color: TEXT }} className="flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl p-8 border shadow-2xl" style={{ background: CARD, borderColor: BORDER }}>
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
            <ArrowRight size={13} className="rotate-180" /> Website
          </Link>
          <div className="flex items-center gap-2.5">
            <Image src="/images/orgi-logo.jpg" alt="ORGI" width={36} height={36} className="rounded-lg bg-white p-0.5" unoptimized />
            <span className="font-heading font-bold tracking-widest text-sm text-white">ORGI</span>
          </div>
        </div>
        <Suspense fallback={<div style={{ color: MUTED }} className="text-sm text-center py-8">Loading...</div>}>
          <AdminLoginForm />
        </Suspense>
      </div>
    </div>
  );
}
