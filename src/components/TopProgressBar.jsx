'use client';

import { useEffect, useState, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export default function TopProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);
  const hideRef = useRef(null);

  const routeKey = `${pathname}?${searchParams?.toString() || ''}`;
  const prevRouteRef = useRef(routeKey);

  // Start bar immediately on internal link clicks
  useEffect(() => {
    const startBar = () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (hideRef.current) clearTimeout(hideRef.current);
      setVisible(true);
      setProgress(18);
      timerRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 88) return prev;
          return prev + Math.max(2, (88 - prev) * 0.14);
        });
      }, 180);
    };

    const handleClick = (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const anchor = e.target?.closest?.('a[href]');
      if (!anchor) return;
      const target = anchor.getAttribute('target');
      if (target && target !== '_self') return;
      if (anchor.hasAttribute('download')) return;

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return;

      try {
        const url = new URL(href, window.location.href);
        if (url.origin !== window.location.origin) return;
        const nextKey = `${url.pathname}?${url.searchParams.toString()}`;
        if (nextKey === `${window.location.pathname}?${window.location.search.replace(/^\?/, '')}`) return;
        startBar();
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener('click', handleClick, true);
    return () => {
      document.removeEventListener('click', handleClick, true);
      if (timerRef.current) clearInterval(timerRef.current);
      if (hideRef.current) clearTimeout(hideRef.current);
    };
  }, []);

  // Complete & fade bar when route changes
  useEffect(() => {
    if (prevRouteRef.current === routeKey) return;
    prevRouteRef.current = routeKey;
    if (timerRef.current) clearInterval(timerRef.current);
    setProgress(100);
    hideRef.current = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 240);
  }, [routeKey]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[99999] h-[2.5px] pointer-events-none"
    >
      <div
        className="h-full bg-gradient-to-r from-[#FF6B00] via-[#FF8533] to-[#FFA05C] shadow-[0_0_10px_rgba(255,107,0,0.85)] transition-[width,opacity] duration-200 ease-out"
        style={{ width: `${progress}%`, opacity: progress === 100 ? 0.9 : 1 }}
      />
    </div>
  );
}
