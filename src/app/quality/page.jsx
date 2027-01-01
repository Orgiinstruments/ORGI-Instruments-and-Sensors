import Link from 'next/link';
import { Shield, Award, CheckCircle, FileCheck, Users, ChevronRight } from 'lucide-react';
import { db } from '@/lib/db';
import ScopeTable from '@/components/ScopeTable';

export const revalidate = 60;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.orgiinstrumentsandsensors.com';

export const metadata = {
  title: 'NABL Accreditation CC-2554 & Scope | ORGI Instruments & Sensors',
  description: 'ORGI Instruments & Sensors NABL Accredited Calibration Laboratory (CC-2554, ISO/IEC 17025:2017, valid 07/02/2025 to 06/02/2029). Download Certificate CC-2554, Scope of Accreditation PDF, and search CMC ranges.',
  keywords: [
    'NABL CC-2554',
    'NABL certificate CC-2554',
    'Scope of Accreditation CC-2554',
    'ISO/IEC 17025:2017 calibration lab Chennai',
    'NABL accredited calibration lab Ambattur',
    'CMC calibration ranges',
    'calibration quality assurance',
  ],
  alternates: { canonical: `${siteUrl}/quality` },
  openGraph: {
    title: 'NABL Accreditation CC-2554 & Scope | ORGI Instruments & Sensors',
    description: 'Download NABL Certificate CC-2554 and Scope of Accreditation PDF, and search calibration ranges.',
    images: [{ url: '/images/hero-bg.png', width: 1200, height: 630, alt: 'ORGI Quality & Technical Competence' }],
    type: 'website',
  },
};

export default async function QualityPage() {
  let certifications = [];
  try {
    certifications = await db.certification.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { createdAt: 'desc' },
    });
  } catch {
    // DB unavailable — render with empty certifications
  }

  return (
    <div className="min-h-screen bg-black pt-32 pb-24">
      <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-6xl">

        {/* Header */}
        <div className="max-w-3xl mb-14">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-5 h-[1px] bg-white/30" />
            <span className="text-white/40 text-[10px] font-heading tracking-[0.3em] uppercase">Quality Management</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-light text-white tracking-tight leading-tight mb-6">
            Quality &amp; Technical Competence
          </h1>
          <p className="text-lg text-secondary font-light leading-relaxed max-w-2xl">
            ORGI Instruments &amp; Sensors is committed to measurement accuracy, structured calibration procedures, and transparent technical reporting.
          </p>
        </div>

        {/* NABL CC-2554 Certificate */}
        <div className="mb-16 p-6 sm:p-8 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
          <img
            src="/images/nabl-cc-2554.jpg"
            alt="NABL Certificate CC-2554"
            className="w-28 h-28 sm:w-32 sm:h-32 object-contain rounded-xl bg-white p-2 shrink-0"
          />
          <div className="flex-1 text-center sm:text-left">
            <span className="text-xs font-heading uppercase tracking-widest text-cyan-400 block mb-2">
              NABL Accredited Calibration Lab &bull; ISO/IEC 17025:2017
            </span>
            <h2 className="text-xl sm:text-2xl font-heading font-medium text-white mb-2">
              Accreditation Number: CC-2554
            </h2>
            <p className="text-xs text-white/60 font-heading tracking-wider uppercase mb-3">
              Standard: ISO/IEC 17025:2017 &bull; Validity: 07/02/2025 to 06/02/2029
            </p>
            <p className="text-secondary text-sm font-light leading-relaxed mb-4">
              ORGI Instruments &amp; Sensors provides NABL accredited calibration services (AT LAB / AT SITE) listed under ISO/IEC 17025:2017 across Electro Technical, Mechanical (Hydraulic &amp; Pneumatic Pressure), and Thermal (Temperature Sensors, Baths, Ovens &amp; Climatic Chambers) disciplines at No. 8A, Natarajan Street, Padmavathi Srinivasan Nagar, Ambattur, Chennai – 600053.
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
              <a
                href="/certificates/Certificate_CC-2554.pdf"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black font-heading text-xs font-semibold uppercase tracking-wider hover:bg-cyan-400 transition-colors"
              >
                <span>VIEW CERTIFICATE</span>
                <span>↗</span>
              </a>
              <a
                href="/certificates/Scope_of_Accreditation_CC-2554.pdf"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/25 text-white font-heading text-xs font-semibold uppercase tracking-wider hover:bg-white/10 hover:border-white/50 transition-colors"
              >
                <span>SCOPE OF ACCREDITATION</span>
                <span>↓</span>
              </a>
            </div>
          </div>
        </div>

        {/* NABL Accredited Disciplines */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-24">
          <div className="p-7 border border-white/5 bg-white/[0.02]">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 border border-white/10 rounded-sm flex items-center justify-center">
                <Shield size={18} className="text-cyan-400" />
              </div>
              <div>
                <h2 className="text-lg font-heading font-light text-white">I) Electro Technical Calibration</h2>
                <p className="text-secondary text-xs font-light">AT LAB/SITE — Source &amp; Measure</p>
              </div>
            </div>
            <div className="flex flex-col gap-2.5 text-xs text-secondary font-light">
              <div><span className="text-white/80">DC Voltage:</span> 1 mV to 1000 V</div>
              <div><span className="text-white/80">DC Current:</span> 10 µA to 10 A</div>
              <div><span className="text-white/80">AC Voltage:</span> 10 mV to 1000 V (Source) / 750 V (Measure)</div>
              <div><span className="text-white/80">AC Current:</span> 100 µA to 10 A (Source) / 1 mA to 10 A (Measure)</div>
              <div><span className="text-white/80">Resistance:</span> 1 Ω to 24 MΩ (Source) / 100 MΩ (Measure)</div>
              <div><span className="text-white/80">Frequency:</span> 10 Hz to 10 kHz</div>
              <div><span className="text-white/80">Simulation Method:</span> Thermocouples J, K, N, T, R, S (-200°C to 1700°C) &amp; RTD PT-100 (-200°C to 600°C)</div>
            </div>
          </div>

          <div className="p-7 border border-white/5 bg-white/[0.02]">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 border border-white/10 rounded-sm flex items-center justify-center">
                <Shield size={18} className="text-cyan-400" />
              </div>
              <div>
                <h2 className="text-lg font-heading font-light text-white">II) Mechanical Calibration</h2>
                <p className="text-secondary text-xs font-light">AT LAB/SITE Pressure Calibration</p>
              </div>
            </div>
            <div className="flex flex-col gap-2.5 text-xs text-secondary font-light">
              <div><span className="text-white/80">Hydraulic Pressure:</span> 0 to 700 BAR</div>
              <div><span className="text-white/80">Pneumatic Pressure:</span> -0.85 to 10 BAR</div>
              <div><span className="text-white/80">Instruments Covered:</span> Dial Pressure Gauges, Digital Pressure Gauges, Pressure Indicators, Pressure Transducers, Pressure Transmitters</div>
            </div>
          </div>

          <div className="p-7 border border-white/5 bg-white/[0.02]">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 border border-white/10 rounded-sm flex items-center justify-center">
                <Shield size={18} className="text-cyan-400" />
              </div>
              <div>
                <h2 className="text-lg font-heading font-light text-white">III) Thermal Calibration</h2>
                <p className="text-secondary text-xs font-light">AT LAB/SITE Thermal Calibration</p>
              </div>
            </div>
            <div className="flex flex-col gap-2.5 text-xs text-secondary font-light">
              <div><span className="text-white/80">Temperature Sensors:</span> -15°C to 1200°C (RTD Sensors, Thermocouples &amp; Thermistors, with or without Indicator / Controller and temperature gauges)</div>
              <div><span className="text-white/80">Temperature Equipment:</span> 0°C to 1000°C (Temperature Baths, Ovens, Climatic Chambers)</div>
            </div>
          </div>
        </div>

        {/* Interactive Searchable Scope of Accreditation Table (CC-2554) */}
        <ScopeTable />

        {/* Quality System */}
        <div className="mb-24">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-5 h-[1px] bg-white/30" />
            <span className="text-white/40 text-[10px] font-heading tracking-[0.3em] uppercase">Our System</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-heading font-light text-white mb-10">
            Quality Management System
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: FileCheck, title: 'Documentation', desc: 'All procedures, work instructions, and quality plans are documented and version-controlled.' },
              { icon: Users, title: 'Competence', desc: 'Personnel are trained and qualified for their roles. Competency records are maintained.' },
              { icon: Award, title: 'Continuous Improvement', desc: 'Regular audits, management reviews, and corrective actions drive ongoing improvement.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-6 border border-white/5 bg-white/[0.02]">
                  <Icon size={20} className="text-white/30 mb-4" />
                  <h3 className="text-white text-sm font-heading tracking-wide mb-2">{item.title}</h3>
                  <p className="text-secondary text-sm font-light leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Safety Procedures */}
        <div className="mb-24">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-5 h-[1px] bg-white/30" />
            <span className="text-white/40 text-[10px] font-heading tracking-[0.3em] uppercase">Safety Procedures</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-heading font-light text-white mb-10">
            Safety Management
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              'Pre-job safety analysis and risk assessment',
              'Toolbox talks and safety briefings',
              'Personal protective equipment (PPE) requirements',
              'Permit-to-work system for high-risk activities',
              'Equipment inspection and certification',
              'Fire prevention and emergency response',
              'Environmental protection procedures',
              'Near-miss and incident reporting'
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-4 p-4 bg-white/[0.02] border border-white/5">
                <CheckCircle className="text-white/20 shrink-0 mt-0.5" size={16} />
                <span className="text-white/60 text-sm font-light">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* DB Certifications */}
        {certifications.length > 0 && (
          <div className="mb-24">
            <h2 className="text-2xl font-heading font-light text-white mb-8 border-b border-white/10 pb-4">
              Verified Certifications
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {certifications.map((cert) => (
                <div key={cert.id} className="border border-white/5 p-6 bg-white/[0.02]">
                  <h3 className="text-white font-heading text-sm mb-1">{cert.title}</h3>
                  <p className="text-secondary text-xs font-light">{cert.issuer}</p>
                  {cert.year && <p className="text-secondary text-xs font-light mt-1">Issued: {cert.year}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="border-t border-white/10 pt-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-heading text-white mb-2">Need quality documentation?</h3>
            <p className="text-white/50">Request copies of our certifications or quality procedures.</p>
          </div>
          <Link href="/contact" className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-[#FF6B00] to-[#FF8533] hover:from-[#FF7A1A] hover:to-[#FFA05C] text-white font-heading text-xs tracking-widest uppercase rounded-full shadow-lg shadow-[#FF6B00]/25 transition-all hover:scale-[1.02]">
            REQUEST RFQ
            <ChevronRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
