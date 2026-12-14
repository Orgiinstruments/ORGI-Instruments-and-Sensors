"use client";
import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { gsap } from "@/lib/gsap";

function useSessionStorageValue(key, initialValue) {
  return useSyncExternalStore(
    () => () => {},
    () => {
      try { return sessionStorage.getItem(key) || initialValue; }
      catch { return initialValue; }
    },
    () => initialValue
  );
}

const SplashIntro = () => {
  const visited = useSessionStorageValue("orgi_visited", "");
  const [dismissed, setDismissed] = useState(false);
  const contentRef = useRef(null);
  const spinnerRef = useRef(null);
  const overlayRef = useRef(null);

  const shouldShow = !visited && !dismissed;

  useEffect(() => {
    if (!shouldShow) return;

    try { sessionStorage.setItem("orgi_visited", "true"); } catch {}
    try { localStorage.removeItem("orgi_first_visit_complete"); } catch {}

    if (contentRef.current) {
      gsap.fromTo(
        contentRef.current,
        { scale: 0.97, opacity: 0, y: 10 },
        { scale: 1, opacity: 1, y: 0, duration: 1.2, ease: "power2.out" }
      );
    }

    if (spinnerRef.current) {
      gsap.to(spinnerRef.current, {
        rotation: 360,
        repeat: -1,
        duration: 3.5,
        ease: "none"
      });
    }

    gsap.to(".splash-mark", {
      scale: 1.04,
      repeat: -1,
      yoyo: true,
      duration: 1.8,
      ease: "sine.inOut"
    });

    const timer = setTimeout(() => {
      if (overlayRef.current) {
        gsap.to(overlayRef.current, {
          opacity: 0,
          scale: 1.015,
          duration: 1.0,
          ease: "power2.inOut",
          onComplete: () => setDismissed(true)
        });
      } else {
        setDismissed(true);
      }
    }, 4000);

    return () => clearTimeout(timer);
  }, [shouldShow]);

  if (!shouldShow) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#061224] px-6 select-none"
      aria-label="Loading ORGI Instruments & Sensors"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500/15 rounded-full blur-[140px] pointer-events-none" />

      <div ref={contentRef} className="relative z-10 flex flex-col items-center justify-center gap-10">
        {/* Temporary text-based ORGI identity */}
        <div className="flex flex-col items-center justify-center text-center">
          <span className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold tracking-[0.2em] text-white">
            ORGI
          </span>
          <span className="mt-2 text-xs sm:text-sm font-medium tracking-[0.3em] uppercase text-cyan-400">
            Instruments &amp; Sensors
          </span>
        </div>

        {/* Below Loading Animation: precision gauge ring */}
        <div className="relative flex items-center justify-center w-28 h-28 sm:w-32 sm:h-32">
          {/* Animated spinning ring */}
          <div
            ref={spinnerRef}
            className="absolute inset-0 rounded-full border-2 border-white/5 border-t-cyan-400 border-r-cyan-400/60 shadow-[0_0_15px_rgba(34,211,238,0.3)]"
          />
          
          {/* Subtle counter-rotating dashed ring */}
          <div 
            className="absolute inset-2 rounded-full border border-dashed border-cyan-400/25 animate-spin" 
            style={{ animationDirection: 'reverse', animationDuration: '4s' }}
          />

          {/* Core Precision Mark */}
          <div className="splash-mark relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center rounded-full border border-cyan-400/30 bg-[#0a192f]/80">
            <span className="font-heading text-sm font-bold tracking-widest text-cyan-300">ORGI</span>
          </div>
        </div>

        {/* Soft, continuous flowing shimmer line */}
        <div className="w-36 sm:w-44 h-[2px] bg-white/10 rounded-full overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400 to-transparent rounded-full -translate-x-full animate-[shimmer_1.8s_ease-in-out_infinite]" />
        </div>
      </div>
    </div>
  );
};

export default SplashIntro;
