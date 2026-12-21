"use client";

import { useState, useEffect, useRef, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Lock, Mail, AlertCircle, ArrowRight, Eye, EyeOff
} from 'lucide-react';
import Image from 'next/image';

/* ─── Design tokens ─────────────────────────────────────── */
const BG       = '#0a0a0a';
const BORDER   = '#1e1e1e';
const BORDER_FOCUS = '#4a4a4a';
const TEXT     = '#ffffff';
const MUTED    = '#a3a3a3';
const DIMMED   = '#333333';
const WHITE    = '#ffffff';

/* ─── Input component ────────────────────────────────────── */
function FormInput({ id, label, type = 'text', name, required, defaultValue, placeholder, autoComplete, icon: Icon, children }) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  return (
    <div>
      <label
        htmlFor={id}
        style={{ display: 'block', fontSize: '12px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: MUTED, marginBottom: '8px' }}
      >
        {label}
      </label>
      <div style={{ position: 'relative' }}>
        {Icon && (
          <Icon
            size={15}
            style={{
              position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)',
              color: focused ? '#888' : '#3a3a3a',
              transition: 'color 0.15s ease',
              pointerEvents: 'none',
            }}
          />
        )}
        <input
          ref={inputRef}
          id={id}
          type={type}
          name={name}
          required={required}
          defaultValue={defaultValue}
          placeholder={placeholder}
          autoComplete={autoComplete || 'off'}
          suppressHydrationWarning
          onFocus={() => {
            setFocused(true);
          }}
          onBlur={() => setFocused(false)}
          style={{
            width: '100%',
            padding: `11px ${children ? '44px' : '13px'} 11px ${Icon ? '40px' : '13px'}`,
            fontSize: '16px',
            color: TEXT,
            background: focused ? '#161616' : '#0f0f0f',
            border: `1px solid ${focused ? BORDER_FOCUS : BORDER}`,
            borderRadius: '6px',
            outline: 'none',
            transition: 'border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease',
            boxShadow: focused ? `0 0 0 3px rgba(255,255,255,0.04)` : 'none',
            boxSizing: 'border-box',
          }}
          className="placeholder-[#2e2e2e]"
        />
        {children && (
          <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)' }}>
            {children}
          </div>
        )}
      </div>
    </div>
  );
}

function LoginFormContent() {
  const searchParams = useSearchParams();
  const [error, setError] = useState(() => {
    const errorParam = searchParams.get('error');
    if (errorParam === 'CredentialsSignin') {
      return 'Invalid credentials. Please verify your email and password.';
    } else if (errorParam) {
      return errorParam;
    }
    return '';
  });

  const infoMessage = searchParams.get('verified') === 'true'
    ? 'Email verified successfully! Once approved by the administrator, you can sign in below.'
    : searchParams.get('reset') === 'success'
      ? 'Password updated successfully! Please sign in with your new password.'
      : '';

  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(t);
  }, []);





  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const fd = new FormData(e.target);
    const email = String(fd.get('email') || '').trim().toLowerCase();
    const password = String(fd.get('password') || '');

    if (!email || !password) {
      setError('Please enter both your email address and password.');
      setLoading(false);
      return;
    }

    try {
      const res = await signIn('credentials', {
        redirect: false,
        email,
        password,
      });
      if (!res || res.error) {
        setError(
          !res?.error || res.error === 'CredentialsSignin'
            ? 'Invalid credentials. Please verify your email and password.'
            : res.error
        );
      } else {
        const sessionRes = await fetch('/api/auth/session', { cache: 'no-store' });
        const sessionData = sessionRes.ok ? await sessionRes.json() : null;
        const role = sessionData?.user?.role;
        const userEmail = sessionData?.user?.email?.toLowerCase();
        const isOwnerAdmin = role === 'ADMIN' && userEmail === 'jkporgi@gmail.com';
        const rawCallback = searchParams.get('callbackUrl');
        const safeCallback = rawCallback && rawCallback.startsWith('/') && !rawCallback.startsWith('//') ? rawCallback : null;

        if (isOwnerAdmin) {
          window.location.assign(safeCallback && safeCallback.startsWith('/admin') ? safeCallback : '/admin/dashboard');
        } else if (role === 'CUSTOMER') {
          window.location.assign(safeCallback && safeCallback.startsWith('/portal') ? safeCallback : '/portal');
        } else {
          window.location.assign(safeCallback && safeCallback.startsWith('/staff') ? safeCallback : '/staff/dashboard');
        }
      }
    } catch {
      setError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '360px',
        opacity: ready ? 1 : 0,
        transform: ready ? 'translateY(0)' : 'translateY(12px)',
        transition: 'opacity 0.4s ease, transform 0.4s ease',
      }}
    >
      {/* ── Header ── */}
      <div style={{ marginBottom: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <h1 style={{
          fontSize: '26px', fontWeight: 700, color: WHITE,
          fontFamily: 'Space Grotesk, Inter, sans-serif',
          letterSpacing: '-0.03em', lineHeight: 1.2,
          marginBottom: '8px',
        }}>
          Sign in to your account
        </h1>
        <p style={{ fontSize: '14px', color: MUTED, lineHeight: 1.6 }}>
          Access your ORGI client portal to manage service requests, assets and billing.
        </p>
      </div>

      {/* ── Success / Info Alert ── */}
      {infoMessage && !error && (
        <div
          role="status"
          style={{
            padding: '12px 14px', borderRadius: '6px', marginBottom: '20px',
            background: 'rgba(16,185,129,0.08)',
            border: '1px solid rgba(16,185,129,0.25)',
          }}
        >
          <p style={{ fontSize: '13px', color: '#34d399', lineHeight: 1.5 }}>{infoMessage}</p>
        </div>
      )}

      {/* ── Error Alert ── */}
      {error && (
        <div
          role="alert"
          style={{
            display: 'flex', alignItems: 'flex-start', gap: '10px',
            padding: '12px 14px', borderRadius: '6px', marginBottom: '20px',
            background: 'rgba(220,38,38,0.06)',
            border: '1px solid rgba(220,38,38,0.2)',
          }}
        >
          <AlertCircle size={14} color="#ef4444" style={{ flexShrink: 0, marginTop: '1px' }} />
          <p style={{ fontSize: '13px', color: '#ef4444', lineHeight: 1.5 }}>{error}</p>
        </div>
      )}

      {/* ── Form ── */}
      <form onSubmit={handleSubmit} noValidate autoComplete="off" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Email */}
        <FormInput
          id="email"
          label="Email Address"
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="Enter your email"
          icon={Mail}
        />

        {/* Password */}
        <FormInput
          id="password"
          label="Password"
          type={showPw ? 'text' : 'password'}
          name="password"
          required
          autoComplete="current-password"
          placeholder="Enter your password"
          icon={Lock}
        >
          <button
            type="button"
            onClick={() => setShowPw(v => !v)}
            tabIndex={-1}
            aria-label={showPw ? 'Hide password' : 'Show password'}
            style={{
              background: 'none', border: 'none', padding: '8px',
              cursor: 'pointer', color: MUTED,
              display: 'flex', alignItems: 'center',
              transition: 'color 0.15s ease',
              minWidth: '44px', minHeight: '44px', justifyContent: 'center',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#888'}
            onMouseLeave={e => e.currentTarget.style.color = MUTED}
          >
            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </FormInput>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-8px' }}>
          <Link href="/auth/forgot-password" style={{ fontSize: '12px', color: MUTED, textDecoration: 'none', transition: 'color 0.15s' }} onMouseEnter={e => e.currentTarget.style.color = WHITE} onMouseLeave={e => e.currentTarget.style.color = MUTED}>
            Forgot password?
          </Link>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          suppressHydrationWarning
          style={{
            marginTop: '4px',
            width: '100%',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            padding: '14px 20px',
            fontSize: '16px', fontWeight: 600,
            color: BG,
            background: loading ? '#d4d4d4' : WHITE,
            border: 'none', borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'background 0.15s ease, box-shadow 0.15s ease',
            letterSpacing: '-0.01em',
            minHeight: '44px',
          }}
          onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#e8e8e8'; }}
          onMouseLeave={e => { if (!loading) e.currentTarget.style.background = WHITE; }}
        >
          {loading ? (
            <>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" style={{ animation: 'spin 0.7s linear infinite' }}>
                <circle cx="12" cy="12" r="10" stroke={BG} strokeWidth="3" strokeOpacity="0.25" />
                <path d="M4 12a8 8 0 018-8" stroke={BG} strokeWidth="3" strokeLinecap="round" />
              </svg>
              <span>Authenticating…</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight size={14} />
            </>
          )}
        </button>
      </form>

      {/* ── Or Divider ── */}
      <div style={{ display: 'flex', alignItems: 'center', margin: '24px 0' }}>
        <div style={{ flex: 1, height: '1px', background: DIMMED }} />
        <span style={{ padding: '0 12px', fontSize: '12px', color: MUTED, letterSpacing: '0.05em' }}>OR</span>
        <div style={{ flex: 1, height: '1px', background: DIMMED }} />
      </div>

      {/* ── Footer ── */}
      <div style={{ marginTop: '32px', textAlign: 'center' }}>
        <p style={{ fontSize: '14px', color: MUTED }}>
          Don't have an account?{' '}
          <Link href="/auth/register" style={{ color: WHITE, textDecoration: 'none', fontWeight: 500 }}>
            Sign up here
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div suppressHydrationWarning style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: BG, color: TEXT, fontFamily: 'Inter, sans-serif', overflow: 'hidden' }}>
      <div style={{
        width: '100%',
        maxWidth: '480px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 32px',
        background: BG,
        position: 'relative',
      }}>
        {/* Go Back Button */}
        <div style={{ alignSelf: 'flex-start', marginBottom: '20px' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: MUTED, textDecoration: 'none', transition: 'color 0.15s ease' }} onMouseEnter={e => e.currentTarget.style.color = WHITE} onMouseLeave={e => e.currentTarget.style.color = MUTED}>
            <ArrowRight size={14} style={{ transform: 'rotate(180deg)' }} /> Go back
          </Link>
        </div>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '40px', alignSelf: 'center' }}>
          <Image
            src="/images/orgi-logo.jpg"
            alt="ORGI"
            width={56}
            height={56}
            className="rounded-xl"
          />
          <span style={{ fontSize: '32px', fontWeight: 700, color: WHITE, fontFamily: 'Space Grotesk, Inter, sans-serif', letterSpacing: '-0.02em' }}>
            ORGI
          </span>
        </div>

        <Suspense fallback={<div style={{ color: MUTED, fontSize: '13px' }}>Loading...</div>}>
          <LoginFormContent />
        </Suspense>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
