import { notFound } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/db';
import { CheckCircle, Shield, ChevronRight, HelpCircle, ArrowRight, Wrench } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import { getEquipmentByServiceSlug } from '@/lib/equipmentData';
import { getAllServices, getServiceBySlug } from '@/data/servicesData';

export async function generateStaticParams() {
  if (process.env.DATABASE_URL) {
    try {
      const services = await db.service.findMany({
        where: { status: 'ACTIVE' },
        select: { slug: true }
      });
      if (services && services.length > 0) {
        return services.map((s) => ({ slug: s.slug }));
      }
    } catch {
      // Fall back to static dataset
    }
  }
  return getAllServices().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  let service;
  if (process.env.DATABASE_URL) {
    try {
      service = await db.service.findUnique({
        where: { slug, status: 'ACTIVE' }
      });
    } catch {
      service = null;
    }
  }

  if (!service) {
    service = getServiceBySlug(slug);
  }

  if (!service) return { title: 'Service Not Found' };

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return {
    title: `${service.title} | ORGI Instruments & Sensors`,
    description: service.description,
    alternates: {
      canonical: `${baseUrl}/services/${slug}`,
    },
    openGraph: {
      title: `${service.title} | ORGI`,
      description: service.description,
      images: [{ url: '/images/hero-bg.png', width: 1200, height: 630, alt: service.title }],
    },
  };
}

function parseJson(str) {
  if (!str) return [];
  try { return JSON.parse(str); } catch { return []; }
}

function parseFaq(str) {
  if (!str) return [];
  try { return JSON.parse(str); } catch { return []; }
}

export default async function ServicePage({ params }) {
  const { slug } = await params;
  let service;
  if (process.env.DATABASE_URL) {
    try {
      service = await db.service.findUnique({
        where: { slug, status: 'ACTIVE' }
      });
    } catch {
      service = null;
    }
  }

  const fallbackService = getServiceBySlug(slug);
  if (!service) {
    service = fallbackService;
  } else if (fallbackService) {
    service = {
      ...fallbackService,
      ...service,
      calibrationTables: fallbackService.calibrationTables,
      labDivision: fallbackService.labDivision,
      accreditation: fallbackService.accreditation,
      labImage: fallbackService.labImage,
      instrumentImage: fallbackService.instrumentImage,
    };
  }

  if (!service) {
    notFound();
  }

  const calibrationTables = service.calibrationTables || [];

  const capabilities = parseJson(service.capabilities);
  const scopeOfWork = parseJson(service.scopeOfWork);
  const processSteps = parseJson(service.processSteps);
  const equipment = parseJson(service.equipment);
  const industriesServed = parseJson(service.industriesServed);
  const faq = parseFaq(service.faq);

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.description,
    provider: {
      '@type': 'Organization',
      name: 'ORGI INSTRUMENTS & SENSORS',
      url: process.env.NEXT_PUBLIC_SITE_URL || 'https://orgiinstrumentsandsensors.vercel.app',
    },
    areaServed: 'IN',
    serviceType: service.title,
  };

  const faqSchema = faq.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(f => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  } : null;

  // Find related services (same category, excluding current)
  let allServices = [];
  if (process.env.DATABASE_URL) {
    try {
      allServices = await db.service.findMany({
        where: { status: 'ACTIVE', NOT: { slug } },
        select: { title: true, slug: true, description: true },
        take: 3,
      });
    } catch {
      allServices = [];
    }
  }
  if (allServices.length === 0) {
    allServices = getAllServices()
      .filter((s) => s.slug !== slug)
      .slice(0, 3)
      .map(({ title, slug: sSlug, description }) => ({ title, slug: sSlug, description }));
  }

  // Query verified equipment catalog items matching this service
  const relatedEquipment = getEquipmentByServiceSlug(slug);

  return (
    <div className="min-h-screen bg-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      {/* 01 — Hero */}
      <section className="pt-32 pb-16 md:pt-40 md:pb-24 border-b border-white/5">
        <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-6xl">
          <Breadcrumbs items={[{ label: 'Services', href: '/services' }, { label: service.title }]} />
          <div className="max-w-4xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-light text-white tracking-tight leading-tight mb-6">
              {service.title}
            </h1>
            <p className="text-lg md:text-xl text-white/60 font-light leading-relaxed max-w-3xl">
              {service.description}
            </p>
          </div>
        </div>
      </section>

      {/* 02 — What we do */}
      {service.content && (
        <section className="py-16 md:py-24 border-b border-white/5">
          <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-6xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-5 h-[1px] bg-white/30" />
              <span className="text-white/40 text-[10px] font-heading tracking-[0.3em] uppercase">What We Do</span>
            </div>
            <p className="text-white/70 text-lg font-light leading-relaxed max-w-4xl">
              {service.content}
            </p>
            {(service.labImage || service.instrumentImage) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
                {service.labImage && (
                  <div className="rounded-xl overflow-hidden border border-white/10 bg-white/[0.02]">
                    <img
                      src={service.labImage}
                      alt={`${service.labDivision || service.title} Facility`}
                      className="w-full h-64 object-cover"
                    />
                    <div className="px-4 py-3 border-t border-white/10 text-xs font-heading tracking-wider uppercase text-white/60">
                      {service.labDivision || service.title} — Laboratory Setup
                    </div>
                  </div>
                )}
                {service.instrumentImage && (
                  <div className="rounded-xl overflow-hidden border border-white/10 bg-white">
                    <img
                      src={service.instrumentImage}
                      alt={`${service.title} Instruments`}
                      className="w-full h-64 object-contain p-2"
                    />
                    <div className="px-4 py-3 border-t border-black/10 bg-black text-xs font-heading tracking-wider uppercase text-white/60">
                      Supported Instruments &amp; Sensors
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 02B — NABL Calibration Parameters & Ranges */}
      {calibrationTables.length > 0 && (
        <section className="py-16 md:py-24 border-b border-white/5">
          <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-6xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-5 h-[1px] bg-white/30" />
              <span className="text-white/40 text-[10px] font-heading tracking-[0.3em] uppercase">
                {service.accreditation || 'NABL Accredited Calibration Scope (CC-2554)'}
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-heading font-light text-white mb-10">
              {service.labDivision ? `${service.labDivision} — Calibration Parameters & Ranges` : 'Calibration Parameters & Ranges'}
            </h2>
            <div className="space-y-10">
              {calibrationTables.map((tbl, tIdx) => (
                <div key={tIdx} className="overflow-x-auto rounded-xl border border-white/10 bg-white/[0.02]">
                  <div className="px-5 py-3.5 bg-white/[0.04] border-b border-white/10 text-xs font-heading tracking-[0.2em] uppercase text-cyan-300">
                    {tbl.heading}
                  </div>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-[11px] font-heading uppercase tracking-wider text-white/50">
                        {tbl.columns.map((col, cIdx) => (
                          <th key={cIdx} className="py-3 px-4 font-medium">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm font-light">
                      {tbl.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-3.5 px-4 text-white/40 w-16 align-top">{row[0]}</td>
                          <td className="py-3.5 px-4 text-white/90 align-top">{row[1]}</td>
                          <td className="py-3.5 px-4 text-cyan-300/90 font-medium align-top whitespace-normal">{row[2]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 03 — Scope of Work */}
      {scopeOfWork.length > 0 && (
        <section className="py-16 md:py-24 border-b border-white/5">
          <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-6xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-5 h-[1px] bg-white/30" />
              <span className="text-white/40 text-[10px] font-heading tracking-[0.3em] uppercase">Scope of Work</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-heading font-light text-white mb-10">
              Specific Activities
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {scopeOfWork.map((item, i) => (
                <div key={i} className="flex items-start gap-4 p-4 bg-white/[0.02] border border-white/5">
                  <CheckCircle className="text-white/30 shrink-0 mt-0.5" size={18} />
                  <span className="text-white/70 text-sm font-light">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 04 — Equipment / Capability */}
      {(equipment.length > 0 || relatedEquipment.length > 0) && (
        <section className="py-16 md:py-24 border-b border-white/5">
          <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-6xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-5 h-[1px] bg-white/30" />
                <span className="text-white/40 text-[10px] font-heading tracking-[0.3em] uppercase">Equipment & Machinery Deployed</span>
              </div>
              <Link 
                href="/equipment"
                className="text-xs font-heading tracking-wider uppercase text-white/50 hover:text-white inline-flex items-center gap-1.5 transition-colors"
              >
                Catalog <ArrowRight size={13} />
              </Link>
            </div>
            
            <h2 className="text-2xl md:text-3xl font-heading font-light text-white mb-10">
              Technical Equipment & Tooling
            </h2>

            {/* Verified Catalog Items (if matched) */}
            {relatedEquipment.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
                {relatedEquipment.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/equipment/${item.slug}`}
                    className="p-5 bg-white/[0.02] border border-white/10 rounded-lg hover:border-white/25 hover:bg-white/[0.04] transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[10px] font-heading tracking-widest uppercase text-accent/80 block mb-1">
                        {item.capacityRange}
                      </span>
                      <h3 className="text-base font-heading font-light text-white group-hover:text-white transition-colors mb-2">
                        {item.title}
                      </h3>
                      <p className="text-white/50 text-xs font-light line-clamp-2 leading-relaxed mb-4">
                        {item.shortDescription}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs font-heading tracking-wider uppercase text-white/70 group-hover:text-white">
                      <span>View Specifications</span>
                      <ArrowRight size={13} />
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Static Capability Equipment List */}
            {equipment.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {equipment.map((item, i) => (
                  <div key={i} className="p-4 bg-white/[0.01] border border-white/5 flex items-center gap-3">
                    <Wrench size={15} className="text-white/30 shrink-0" />
                    <p className="text-white/70 text-sm font-light">{item}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 05 — Process */}
      {processSteps.length > 0 && (
        <section className="py-16 md:py-24 border-b border-white/5">
          <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-6xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-5 h-[1px] bg-white/30" />
              <span className="text-white/40 text-[10px] font-heading tracking-[0.3em] uppercase">Process</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-heading font-light text-white mb-10">
              Our Workflow
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {processSteps.map((step, i) => (
                <div key={i} className="relative">
                  <div className="text-5xl font-heading font-bold text-white/[0.04] select-none mb-2">
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 bg-white/30 rounded-full" />
                    <span className="text-white/70 text-sm font-heading tracking-wide">{step}</span>
                  </div>
                  {i < processSteps.length - 1 && (
                    <div className="hidden lg:block absolute top-3 left-full w-full h-[1px] bg-gradient-to-r from-white/10 to-transparent" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 06 — Industries Served */}
      {industriesServed.length > 0 && (
        <section className="py-16 md:py-24 border-b border-white/5">
          <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-6xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-5 h-[1px] bg-white/30" />
              <span className="text-white/40 text-[10px] font-heading tracking-[0.3em] uppercase">Industries Served</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-heading font-light text-white mb-10">
              Sector Applications
            </h2>
            <div className="flex flex-wrap gap-3">
              {industriesServed.map((industry, i) => {
                const slugMap = {
                  'Manufacturing': 'industrial-manufacturing',
                  'Power & Energy': 'power-energy',
                  'Industrial Maintenance': 'industrial-maintenance',
                  'Commercial': 'commercial-power',
                  'Oil & Gas': 'industrial-manufacturing',
                  'Construction': 'industrial-manufacturing',
                  'Infrastructure': 'industrial-manufacturing',
                  'Events': 'commercial-power',
                  'Automotive': 'industrial-manufacturing',
                  'Marine': 'power-energy',
                };
                const slug = slugMap[industry] || 'industrial-manufacturing';
                return (
                  <Link
                    key={i}
                    href={`/industries/${slug}`}
                    className="px-5 py-3 border border-white/10 text-white/60 text-sm font-heading tracking-wide hover:border-white/30 hover:text-white transition-colors"
                  >
                    {industry}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 07 — Safety & Quality */}
      <section className="py-16 md:py-24 border-b border-white/5">
        <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-6xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-5 h-[1px] bg-white/30" />
            <span className="text-white/40 text-[10px] font-heading tracking-[0.3em] uppercase">Safety & Quality</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-heading font-light text-white mb-10">
            Quality Assurance
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-6 bg-white/[0.02] border border-white/5">
              <div className="flex items-center gap-3 mb-4">
                <Shield size={20} className="text-white/40" />
                <h3 className="text-white text-sm font-heading tracking-wide">ISO 9001:2015</h3>
              </div>
              <p className="text-secondary text-sm font-light leading-relaxed">
                Quality management system certified. All work follows documented procedures with traceable inspection records.
              </p>
            </div>
            <div className="p-6 bg-white/[0.02] border border-white/5">
              <div className="flex items-center gap-3 mb-4">
                <Shield size={20} className="text-white/40" />
                <h3 className="text-white text-sm font-heading tracking-wide">ISO 45001:2018</h3>
              </div>
              <p className="text-secondary text-sm font-light leading-relaxed">
                Occupational health and safety management. Safety-first approach with risk assessment for every project.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 08 — Capabilities */}
      {capabilities.length > 0 && (
        <section className="py-16 md:py-24 border-b border-white/5">
          <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-6xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-5 h-[1px] bg-white/30" />
              <span className="text-white/40 text-[10px] font-heading tracking-[0.3em] uppercase">Capabilities</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-heading font-light text-white mb-10">
              Core Capabilities
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {capabilities.map((cap, i) => (
                <div key={i} className="flex items-start gap-4 p-4 bg-white/[0.02] border border-white/5">
                  <CheckCircle className="text-white/30 shrink-0 mt-0.5" size={18} />
                  <span className="text-white/70 text-sm font-light">{cap}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 09 — FAQ */}
      {faq.length > 0 && (
        <section className="py-16 md:py-24 border-b border-white/5">
          <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-6xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-5 h-[1px] bg-white/30" />
              <span className="text-white/40 text-[10px] font-heading tracking-[0.3em] uppercase">FAQ</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-heading font-light text-white mb-10">
              Frequently Asked Questions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {faq.map((item, i) => (
                <div key={i} className="border border-white/5 p-6 bg-white/[0.02]">
                  <div className="flex items-start gap-3 mb-3">
                    <HelpCircle size={16} className="text-white/30 mt-0.5 shrink-0" />
                    <h3 className="text-white text-sm font-medium leading-relaxed">{item.question}</h3>
                  </div>
                   <p className="text-secondary text-sm font-light leading-relaxed pl-0 md:pl-7">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10 — RFQ CTA */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-6xl">
          <div className="p-8 md:p-12 bg-white/[0.02] border border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <p className="text-white/40 text-[10px] font-heading tracking-[0.3em] uppercase mb-3">Have a similar requirement?</p>
              <h3 className="text-2xl md:text-3xl font-heading font-light text-white mb-2">
                REQUEST RFQ
              </h3>
              <p className="text-white/50 text-sm font-light">
                Our engineering team will review your requirements and respond within 24-48 hours.
              </p>
            </div>
            <Link
              href={`/contact?service=${service.slug}`}
              className="inline-flex items-center justify-center gap-3 w-full md:w-auto px-8 py-4 bg-gradient-to-r from-[#FF6B00] to-[#FF8533] hover:from-[#FF7A1A] hover:to-[#FFA05C] text-white font-heading text-xs tracking-widest uppercase rounded-full shadow-lg shadow-[#FF6B00]/25 transition-all hover:scale-[1.02] shrink-0"
            >
              REQUEST RFQ
              <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Related Services */}
      {allServices.length > 0 && (
        <section className="py-16 md:py-20 border-t border-white/5">
          <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-6xl">
            <h2 className="text-2xl md:text-3xl font-heading font-light text-white mb-10">Related Services</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {allServices.map((s) => (
                <Link
                  key={s.slug}
                  href={`/services/${s.slug}`}
                  className="group p-6 bg-white/[0.02] border border-white/5 rounded-xl hover:border-white/15 transition-colors duration-300"
                >
                  <h3 className="font-heading font-light text-white mb-2 group-hover:text-accent transition-colors">{s.title}</h3>
                  <p className="text-secondary text-sm font-light line-clamp-2">{s.description}</p>
                  <span className="inline-flex items-center gap-1 text-secondary text-xs font-heading tracking-widest uppercase mt-4 group-hover:text-white transition-colors">
                    Learn more <ChevronRight size={12} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
