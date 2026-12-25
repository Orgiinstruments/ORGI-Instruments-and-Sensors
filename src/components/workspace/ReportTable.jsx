'use client';

import { makeSpreadsheet } from '@/lib/workspace/spreadsheet.mjs';
import { useState } from 'react';

export default function ReportTable({ title, columns, rows, filename }) {
  const [error, setError] = useState('');
  function excel() {
    const url = URL.createObjectURL(new Blob([makeSpreadsheet(columns, rows)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    const a = document.createElement('a');
    a.href = url; a.download = filename + '.xlsx'; a.click();
    URL.revokeObjectURL(url);
  }
  async function pdf() {
    try {
      setError('');
      const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
      const doc = new jsPDF();
      doc.text(title, 14, 18);
      autoTable(doc, { head: [columns], body: rows.map(r => r.map(String)), startY: 24 });
      doc.save(filename + '.pdf');
    } catch { setError('PDF export failed. You can still print this report.'); }
  }
  function download() {
    const csv = [columns, ...rows].map(row => row.map(v => '"' + String(v ?? '').replaceAll('"', '""') + '"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = filename + '.csv'; a.click();
    URL.revokeObjectURL(url);
  }
  return <section className="space-y-3 business-print">
    <div className="flex flex-wrap items-center gap-3"><h3 className="font-semibold text-lg">{title}</h3>
      <button type="button" onClick={download} className="rounded bg-blue-600 text-white px-3 py-2 text-sm print:hidden">Export CSV</button>
      <button type="button" onClick={excel} className="rounded bg-blue-600 text-white px-3 py-2 text-sm print:hidden">Export Excel</button>
      <button type="button" onClick={pdf} className="rounded bg-blue-600 text-white px-3 py-2 text-sm print:hidden">Export PDF</button>
      <button type="button" onClick={() => window.print()} className="rounded border border-current/30 px-3 py-2 text-sm print:hidden">Print / Save PDF</button>
    </div>
    {error && <p role="alert" className="text-red-500">{error}</p>}
    <div className="overflow-x-auto"><table className="w-full text-left text-sm border-collapse">
      <thead><tr>{columns.map(c => <th key={c} className="border border-current/20 p-2">{c}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j} className="border border-current/20 p-2">{String(v ?? '')}</td>)}</tr>)}</tbody>
    </table></div>
  </section>;
}
