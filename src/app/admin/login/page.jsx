"use client";

import { useState, useEffect, useRef, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Lock, Mail, AlertCircle, ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react';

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
    <div className="w-full">
      <div className="mb-7 text-center">
        <span className="inline-block text-[11px] font-heading font-semibold uppercase tracking-[0.22em] text-accent mb-2">
          Admin Portal
        </span>
        <h1 className="font-heading text-2xl font-bold text-white tracking-tight">
          Administrator Sign In
        </h1>
      </div>

      {error && (
        <div role="alert" className="mb-5 p-3.5 rounded-lg bg-red-500/10 border border-red-500/30 flex items-start gap-2.5">
          <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
          <p className="text-xs text-red-300 leading-relaxed">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate autoComplete="off" className="space-y-4">
        <div>
          <label htmlFor="admin-email" className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-secondary mb-2">
            Email Address
          </label>
          <div className="relative">
            <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              ref={emailRef}
              id="admin-email"
              name="email"
              type="email"
              required
              defaultValue="jkporgi@gmail.com"
              placeholder="jkporgi@gmail.com"
              className="w-full pl-10 pr-4 py-3 rounded-lg bg-black border border-white/15 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-accent transition-colors"
            />
          </div>
        </div>

        <div>
          <label htmlFor="admin-password" className="block text-[11px] font-heading font-semibold uppercase tracking-wider text-secondary mb-2">
            Password
          </label>
          <div className="relative">
            <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              id="admin-password"
              name="password"
              type={showPw ? 'text' : 'password'}
              required
              autoComplete="current-password"
              placeholder="Enter administrator password"
              className="w-full pl-10 pr-12 py-3 rounded-lg bg-black border border-white/15 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-accent transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-zinc-400 hover:text-white transition-colors"
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <Link href="/auth/forgot-password" className="text-xs text-secondary hover:text-accent transition-colors">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-accent text-white font-heading font-semibold text-sm tracking-wide hover:bg-accent-hover transition-colors disabled:opacity-60"
        >
          <span>{loading ? 'Verifying...' : 'Sign In'}</span>
          {!loading && <ArrowRight size={15} />}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between text-xs">
        <Link href="/" className="inline-flex items-center gap-1.5 text-secondary hover:text-white transition-colors">
          <ArrowLeft size={13} /> Back to Website
        </Link>
        <Link href="/staff/login" className="text-accent hover:text-accent-hover font-medium transition-colors">
          Staff Login →
        </Link>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden">
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[480px] h-[220px] bg-accent/10 blur-[120px] rounded-full" />

      <div className="w-full max-w-md rounded-2xl p-8 bg-[#09090b] border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.85)] relative z-10">
        <div className="flex flex-col items-center mb-6">
          <Link href="/" className="flex items-center gap-3 group">
            <Image
              src="/images/orgi-logo.jpg"
              alt="ORGI Instruments & Sensors"
              width={44}
              height={44}
              className="rounded-lg bg-white p-0.5"
              unoptimized
            />
            <div className="flex flex-col leading-none">
              <span className="font-heading text-xl font-bold tracking-[0.18em] text-white group-hover:text-accent transition-colors">
                ORGI
              </span>
              <span className="mt-1 text-[10px] font-medium tracking-[0.2em] uppercase text-secondary">
                Instruments &amp; Sensors
              </span>
            </div>
          </Link>
        </div>

        <Suspense fallback={<div className="text-secondary text-sm text-center py-8">Loading...</div>}>
          <AdminLoginForm />
        </Suspense>
      </div>
    </div>
  );
}
