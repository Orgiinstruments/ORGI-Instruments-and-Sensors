"use client";

import { useMemo, useState } from 'react';
import { Search, Download, X, SlidersHorizontal } from 'lucide-react';
import { PERMANENT_SCOPE, SITE_SCOPE, SCOPE_META } from '@/data/scopeData';

const DISCIPLINES = ['All', 'Electro Technical', 'Mechanical', 'Thermal'];

export default function ScopeTable() {
  const [facility, setFacility] = useState('permanent');
  const [discipline, setDiscipline] = useState('All');
  const [query, setQuery] = useState('');

  const rows = facility === 'permanent' ? PERMANENT_SCOPE : SITE_SCOPE;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(([sno, disc, group, measurand, method, range, cmc]) => {
      if (discipline !== 'All' && disc !== discipline) return false;
      if (!q) return true;
      return `${sno} ${disc} ${group} ${measurand} ${method} ${range} ${cmc}`.toLowerCase().includes(q);
    });
  }, [rows, discipline, query]);

  return (
    <section id="scope-table" className="mb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-5 h-[1px] bg-accent" />
            <span className="text-accent text-[10px] font-heading tracking-[0.3em] uppercase">
              Interactive Scope Lookup &bull; {SCOPE_META.certificateNumber}
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-heading font-light text-white">
            Scope of Accreditation ({SCOPE_META.standard})
          </h2>
          <p className="text-secondary text-sm font-light mt-1">
            Search accredited parameters, calibration ranges, methods, and CMC values. Valid {SCOPE_META.validity}.
          </p>
        </div>

        <a
          href={SCOPE_META.pdfHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent text-white font-heading text-xs font-semibold uppercase tracking-wider hover:bg-accent-hover transition-colors self-start md:self-auto shrink-0"
        >
          <Download size={14} />
          <span>Download Full PDF</span>
        </a>
      </div>

      {/* Controls */}
      <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 mb-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
          {/* Facility toggle */}
          <div className="inline-flex p-1 rounded-lg bg-black border border-white/10 self-start">
            <button
              type="button"
              onClick={() => setFacility('permanent')}
              className={`px-4 py-2 rounded-md text-xs font-heading uppercase tracking-wider transition-colors ${
                facility === 'permanent' ? 'bg-accent text-white font-semibold' : 'text-secondary hover:text-white'
              }`}
            >
              Permanent Lab ({PERMANENT_SCOPE.length})
            </button>
            <button
              type="button"
              onClick={() => setFacility('site')}
              className={`px-4 py-2 rounded-md text-xs font-heading uppercase tracking-wider transition-colors ${
                facility === 'site' ? 'bg-accent text-white font-semibold' : 'text-secondary hover:text-white'
              }`}
            >
              Site Facility ({SITE_SCOPE.length})
            </button>
          </div>

          {/* Search input */}
          <div className="relative flex-1 lg:max-w-md">
            <label htmlFor="scope-search" className="sr-only">Search accredited scope</label>
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
            <input
              id="scope-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search thermocouple, RTD, pressure, voltage, furnace..."
              className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-black border border-white/15 text-white text-sm placeholder:text-white/35 focus:outline-none focus:border-accent"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear scope search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white p-1"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Discipline pills + count */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {DISCIPLINES.map((disc) => (
              <button
                key={disc}
                type="button"
                onClick={() => setDiscipline(disc)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-heading uppercase tracking-wider border transition-colors ${
                  discipline === disc
                    ? 'bg-white text-black border-white font-semibold'
                    : 'bg-transparent text-secondary border-white/10 hover:border-white/30 hover:text-white'
                }`}
              >
                {disc}
              </button>
            ))}
          </div>
          <span className="text-xs font-heading uppercase tracking-wider text-white/45 inline-flex items-center gap-1.5">
            <SlidersHorizontal size={12} />
            Showing {filtered.length} of {rows.length}
          </span>
        </div>
      </div>

      {/* Scrollable Table */}
      <div className="rounded-xl border border-white/10 bg-[#09090b] overflow-hidden">
        <div data-lenis-prevent className="overflow-x-auto max-h-[520px] overflow-y-auto overscroll-contain">
          <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[760px]">
            <thead className="sticky top-0 bg-black border-b border-white/15 text-[11px] font-heading uppercase tracking-wider text-white/60 z-10">
              <tr>
                <th className="py-3 px-3 w-12">S.No</th>
                <th className="py-3 px-3">Discipline</th>
                <th className="py-3 px-3">Parameter / Instrument</th>
                <th className="py-3 px-3">Calibration Method</th>
                <th className="py-3 px-3">Range</th>
                <th className="py-3 px-3 whitespace-nowrap">CMC (±)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.length > 0 ? (
                filtered.map(([sno, disc, group, measurand, method, range, cmc]) => (
                  <tr key={`${facility}-${sno}`} className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-3 px-3 text-white/45 font-mono text-xs">{sno}</td>
                    <td className="py-3 px-3">
                      <span className="text-white font-medium block text-xs">{disc}</span>
                      <span className="text-white/45 text-[11px]">{group}</span>
                    </td>
                    <td className="py-3 px-3 text-white/90">{measurand}</td>
                    <td className="py-3 px-3 text-secondary text-xs">{method}</td>
                    <td className="py-3 px-3 text-accent font-medium whitespace-nowrap text-xs">{range}</td>
                    <td className="py-3 px-3 text-emerald-300 whitespace-nowrap font-mono text-xs">{cmc}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-secondary text-sm">
                    No accredited parameters matched &ldquo;{query}&rdquo;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 border-t border-white/10 bg-black/60 text-[11px] text-white/45">
          * CMCs represent expanded uncertainties expressed at approximately the 95% level of confidence (coverage factor k = 2). Source: NABL {SCOPE_META.certificateNumber} ({SCOPE_META.standard}), amended {SCOPE_META.lastAmended}.
        </div>
      </div>
    </section>
  );
}
