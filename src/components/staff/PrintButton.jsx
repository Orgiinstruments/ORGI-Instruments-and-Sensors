'use client';

export default function PrintButton() {
  return <button type="button" onClick={() => window.print()} className="rounded border border-white/20 px-3 py-2 text-sm print:hidden">Print</button>;
}
