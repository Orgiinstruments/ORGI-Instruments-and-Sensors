"use client";

import { useEffect, useRef, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { MailCheck, AlertCircle, Loader2, ArrowRight } from 'lucide-react';

function VerifyEmailLogic() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const hasRunRef = useRef(false);

  const [status, setStatus] = useState(() => {
    if (!token) {
      return { type: 'error', message: 'Invalid or missing verification token.' };
    }
    return { type: 'loading', message: 'Verifying your email address...' };
  });

  useEffect(() => {
    if (!token || hasRunRef.current) return;
    hasRunRef.current = true;

    let timer;
    const verifyToken = async () => {
      try {
        const res = await fetch('/api/auth/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });

        const data = await res.json();

        if (res.ok) {
          setStatus({
            type: 'success',
            message: 'Your email address is verified! Once approved by the Administrator (jkporgi@gmail.com), you can sign in to the Staff Portal.',
          });
          timer = setTimeout(() => {
            router.push('/staff/login?verified=true');
          }, 4000);
        } else {
          setStatus({
            type: 'error',
            message: data.message || 'This verification link is invalid or has already been used.',
          });
        }
      } catch {
        setStatus({ type: 'error', message: 'Failed to verify email. Please try again.' });
      }
    };

    verifyToken();
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [token, router]);

  return (
    <div className="text-center">
      {status.type === 'loading' && (
        <>
          <Loader2 size={32} className="text-accent animate-spin mx-auto mb-5" />
          <h1 className="font-heading text-xl font-bold text-white mb-2">
            Verifying Email
          </h1>
          <p className="text-sm text-secondary">{status.message}</p>
        </>
      )}

      {status.type === 'success' && (
        <>
          <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-5">
            <MailCheck size={24} className="text-emerald-400" />
          </div>
          <h1 className="font-heading text-xl font-bold text-white mb-2">
            Email Verified Successfully
          </h1>
          <p className="text-sm text-secondary leading-relaxed mb-6">{status.message}</p>
          <Link
            href="/staff/login?verified=true"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-white font-heading text-xs font-semibold uppercase tracking-wider hover:bg-accent-hover transition-colors"
          >
            Go to Staff Login <ArrowRight size={14} />
          </Link>
        </>
      )}

      {status.type === 'error' && (
        <>
          <div className="w-14 h-14 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto mb-5">
            <AlertCircle size={24} className="text-red-400" />
          </div>
          <h1 className="font-heading text-xl font-bold text-white mb-2">
            Verification Link Unavailable
          </h1>
          <p className="text-sm text-secondary leading-relaxed mb-6">
            {status.message} If you already verified your email, please wait for Admin approval and sign in below.
          </p>
          <Link
            href="/staff/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-white font-heading text-xs font-semibold uppercase tracking-wider hover:bg-accent-hover transition-colors"
          >
            Go to Staff Login <ArrowRight size={14} />
          </Link>
        </>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden">
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[480px] h-[220px] bg-accent/10 blur-[120px] rounded-full" />
      <div className="w-full max-w-md rounded-2xl p-8 bg-[#09090b] border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.85)] relative z-10">
        <div className="flex flex-col items-center mb-6">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/images/orgi-logo.jpg"
              alt="ORGI Instruments & Sensors"
              width={44}
              height={44}
              className="rounded-lg bg-white p-0.5"
              unoptimized
            />
            <div className="flex flex-col leading-none">
              <span className="font-heading text-xl font-bold tracking-[0.18em] text-white">ORGI</span>
              <span className="mt-1 text-[10px] font-medium tracking-[0.2em] uppercase text-secondary">
                Instruments &amp; Sensors
              </span>
            </div>
          </Link>
        </div>
        <Suspense fallback={<div className="text-secondary text-sm text-center py-6">Loading...</div>}>
          <VerifyEmailLogic />
        </Suspense>
      </div>
    </div>
  );
}
