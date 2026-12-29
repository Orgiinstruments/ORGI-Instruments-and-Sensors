'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, X, ArrowRight, Sparkles, Wrench, Cpu, FileText, CheckCircle2 } from 'lucide-react';
import { EQUIPMENT_ITEMS } from '@/lib/equipmentData';
import { DEFAULT_PROJECTS } from '@/data/projectsData';

const STATIC_SEARCH_ITEMS = [
  // Three NABL Calibration Divisions
  { type: 'Service', title: 'Electro Technical Calibration', href: '/services/electro-technical-calibration', subtitle: 'AT LAB/SITE Source & Measure — DC/AC Voltage, Current, Resistance, Frequency, Simulation Method', icon: Cpu },
  { type: 'Service', title: 'Mechanical Calibration', href: '/services/mechanical-calibration', subtitle: 'AT LAB/SITE Hydraulic (0 to 700 BAR) & Pneumatic (-0.85 to 10 BAR) Pressure Calibration', icon: Wrench },
  { type: 'Service', title: 'Thermal Calibration', href: '/services/thermal-calibration', subtitle: 'AT LAB/SITE Temperature Sensors (-15°C to 1200°C) & Baths, Ovens, Climatic Chambers (0°C to 1000°C)', icon: Cpu },

  // Accreditation & Capabilities
  { type: 'Accreditation', title: 'NABL Accredited Calibration Lab (CC-2554)', href: '/quality', subtitle: 'No. 8A, Natarajan Street, Padmavathi Srinivasan Nagar, Ambattur, Chennai – 600053', icon: CheckCircle2 },
  { type: 'Action', title: 'Request RFQ / Technical Quotation', href: '/contact', subtitle: 'Contact ORGI at +91 9444386671 or orginabllab@gmail.com', icon: FileText },
  { type: 'Action', title: 'Calibration & Product Capabilities', href: '/capabilities', subtitle: 'Complete NABL calibration lab ranges, thermocouples, and heating products', icon: FileText },
];

export default function GlobalSearch({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const router = useRouter();

  // Combine static entities with Equipment and Project items
  const allSearchable = useMemo(() => {
    const equipmentMapped = EQUIPMENT_ITEMS.map((item) => ({
      type: 'Equipment',
      title: item.title,
      href: `/equipment/${item.slug}`,
      subtitle: `${item.capacityRange} — ${item.supportedBrands}`,
      icon: Cpu,
    }));
    const projectsMapped = DEFAULT_PROJECTS.map((proj) => ({
      type: 'Project',
      title: proj.title,
      href: `/projects/${proj.slug}`,
      subtitle: `${proj.category} • ${proj.scope}`,
      icon: CheckCircle2,
    }));
    return [...STATIC_SEARCH_ITEMS, ...equipmentMapped, ...projectsMapped];
  }, []);

  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allSearchable.slice(0, 8); // show initial recommendations

    return allSearchable.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
    ).slice(0, 10);
  }, [allSearchable, query]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredResults.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredResults.length) % Math.max(1, filteredResults.length));
      } else if (e.key === 'Enter') {
        if (filteredResults[selectedIndex]) {
          e.preventDefault();
          router.push(filteredResults[selectedIndex].href);
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredResults, selectedIndex, router, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[200] flex items-start justify-center p-4 sm:p-6 md:p-12"
      role="dialog"
      aria-modal="true"
      aria-label="Global Search"
    >
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity" 
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div 
        data-lenis-prevent
        className="relative w-full max-w-lg bg-[#0a0e17]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl overflow-hidden mt-8 md:mt-16 transition-all transform animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-white/10 bg-white/[0.02]">
          <Search size={16} className="text-white/40 shrink-0 mr-2.5" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search equipment, services, industries..."
            className="w-full bg-transparent text-white placeholder:text-white/30 text-sm font-light focus:outline-none"
            aria-label="Search site content"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-white/40 hover:text-white p-1 mr-1.5"
              aria-label="Clear search input"
            >
              <X size={14} />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-[10px] font-heading tracking-wider uppercase text-white/40 hover:text-white px-1.5 py-0.5 border border-white/10 rounded"
            aria-label="Close search"
          >
            ESC
          </button>
        </div>

        {/* Results List */}
        <div
          data-lenis-prevent
          className="max-h-[50vh] overflow-y-auto overscroll-contain p-2 divide-y divide-white/[0.03]"
        >
          {filteredResults.length > 0 ? (
            filteredResults.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const Icon = item.icon || Sparkles;

              return (
                <Link
                  key={`${item.type}-${item.title}-${idx}`}
                  href={item.href}
                  onClick={onClose}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between gap-3 p-2.5 rounded-lg transition-all ${
                    isSelected
                      ? 'bg-white/10 text-white'
                      : 'text-white/80 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 border ${
                      isSelected 
                        ? 'bg-white text-black border-white' 
                        : 'bg-white/[0.03] text-white/60 border-white/10'
                    }`}>
                      <Icon size={13} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] font-heading tracking-wider uppercase px-1.5 py-0.5 rounded ${
                          item.type === 'Equipment'
                            ? 'bg-accent/15 text-accent border border-accent/30'
                            : item.type === 'Project'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : item.type === 'Service'
                            ? 'bg-[#FF6B00]/20 text-[#FF8533] border border-[#FF6B00]/30'
                            : item.type === 'Industry'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25'
                            : 'bg-white/10 text-white/70'
                        }`}>
                          {item.type}
                        </span>
                        <h4 className="text-xs font-medium text-white truncate">
                          {item.title}
                        </h4>
                      </div>
                      <p className="text-[11px] text-white/40 font-light truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1 text-[11px] font-heading uppercase tracking-wider text-white/30">
                    <ArrowRight size={12} className={isSelected ? 'text-white translate-x-0.5 transition-transform' : ''} />
                  </div>
                </Link>
              );
            })
          ) : (
            <div className="p-6 text-center text-white/40">
              <p className="text-xs">No results found for &ldquo;{query}&rdquo;</p>
            </div>
          )}
        </div>

        {/* Footer Shortcut Bar */}
        <div className="px-3.5 py-2 bg-white/[0.01] border-t border-white/5 flex items-center justify-between text-[10px] font-heading tracking-wider uppercase text-white/30">
          <div className="hidden sm:flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
          </div>
          <Link
            href="/contact"
            onClick={onClose}
            className="text-accent hover:underline flex items-center gap-1 ml-auto"
          >
            RFQ Form <ArrowRight size={10} />
          </Link>
        </div>
      </div>
    </div>
  );
}
