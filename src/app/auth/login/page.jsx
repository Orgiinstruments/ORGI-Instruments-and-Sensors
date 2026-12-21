import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Users, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Sign In | ORGI Instruments & Sensors',
  robots: 'noindex, nofollow',
};

export default function AuthPortalChoicePage() {
  return (
    <div className="min-h-screen bg-[#070b14] text-white flex items-center justify-center p-6">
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

        <div className="text-center mb-7">
          <h1 className="text-2xl font-bold text-white tracking-tight mb-2">
            ORGI Access Portals
          </h1>
          <p className="text-sm text-slate-400">
            Select the portal that matches your account role.
          </p>
        </div>

        <div className="space-y-3">
          <Link
            href="/admin/login"
            className="flex items-center justify-between p-4 rounded-xl bg-amber-500/10 border border-amber-400/30 hover:bg-amber-500/20 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-300">
                <ShieldCheck size={20} />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">Administrator Login</div>
                <div className="text-xs text-amber-200/70">Predefined owner only (jkporgi@gmail.com)</div>
              </div>
            </div>
            <ArrowRight size={16} className="text-amber-300" />
          </Link>

          <Link
            href="/staff/login"
            className="flex items-center justify-between p-4 rounded-xl bg-cyan-500/10 border border-cyan-400/30 hover:bg-cyan-500/20 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-300">
                <Users size={20} />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">Staff Login</div>
                <div className="text-xs text-cyan-200/70">Approved staff &amp; new staff registration</div>
              </div>
            </div>
            <ArrowRight size={16} className="text-cyan-300" />
          </Link>
        </div>
      </div>
    </div>
  );
}
