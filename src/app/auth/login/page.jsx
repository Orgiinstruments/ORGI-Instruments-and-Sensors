import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Users, ArrowLeft, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Sign In | ORGI Instruments & Sensors',
  robots: 'noindex, nofollow',
};

export default async function AuthPortalChoicePage({ searchParams }) {
  const params = await searchParams;
  const isVerified = params?.verified === 'true';
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-4 py-10 relative overflow-hidden">
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[480px] h-[220px] bg-accent/10 blur-[120px] rounded-full" />

      <div className="w-full max-w-md rounded-2xl p-8 bg-[#09090b] border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.85)] relative z-10">
        <div className="flex flex-col items-center mb-7">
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

        <div className="text-center mb-7">
          <span className="inline-block text-[11px] font-heading font-semibold uppercase tracking-[0.22em] text-accent mb-2">
            Access Portals
          </span>
          <h1 className="font-heading text-2xl font-bold text-white tracking-tight">
            Select Portal
          </h1>
        </div>

        {isVerified && (
          <div className="mb-5 p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 text-center leading-relaxed">
            Email verified successfully! Once approved by the Administrator (jkporgi@gmail.com), you can sign in to the Staff Portal.
          </div>
        )}

        <div className="space-y-3">
          <Link
            href="/admin/login"
            className="flex items-center justify-between p-4 rounded-xl bg-black border border-white/10 hover:border-accent/60 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent/15 border border-accent/30 flex items-center justify-center text-accent">
                <ShieldCheck size={20} />
              </div>
              <div>
                <div className="font-heading text-sm font-semibold text-white group-hover:text-accent transition-colors">
                  Administrator Login
                </div>
                <div className="text-xs text-secondary">Owner access (jkporgi@gmail.com)</div>
              </div>
            </div>
            <ArrowRight size={16} className="text-secondary group-hover:text-accent transition-colors" />
          </Link>

          <Link
            href="/staff/login"
            className="flex items-center justify-between p-4 rounded-xl bg-black border border-white/10 hover:border-accent/60 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/15 flex items-center justify-center text-white">
                <Users size={20} />
              </div>
              <div>
                <div className="font-heading text-sm font-semibold text-white group-hover:text-accent transition-colors">
                  Staff Login
                </div>
                <div className="text-xs text-secondary">Approved staff &amp; registration</div>
              </div>
            </div>
            <ArrowRight size={16} className="text-secondary group-hover:text-accent transition-colors" />
          </Link>
        </div>

        <div className="mt-6 pt-5 border-t border-white/10 text-center">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-secondary hover:text-white transition-colors">
            <ArrowLeft size={13} /> Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
