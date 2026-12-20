import Link from 'next/link';
import { Zap, Gauge, Thermometer, Flame, ChevronRight } from 'lucide-react';
import { db } from '@/lib/db';
import { getAllServices } from '@/data/servicesData';

export const revalidate = 60;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://orgiinstrumentsandsensors.vercel.app';

export const metadata = {
  title: 'Capabilities | ORGI Instruments & Sensors',
  description: 'NABL Accredited Calibration Lab (CC-2554) capabilities across Electro Technical, Mechanical, and Thermal calibration, thermocouples, and industrial heating products.',
  openGraph: {
    title: 'Capabilities | ORGI Instruments & Sensors',
    description: 'NABL Accredited Calibration Lab (CC-2554) capabilities across Electro Technical, Mechanical, and Thermal calibration, thermocouples, and industrial heating products.',
    url: `${siteUrl}/capabilities`,
    images: [{ url: '/images/hero-bg.png', width: 1200, height: 630, alt: 'ORGI Capabilities' }],
    type: 'website',
  },
  alternates: {
    canonical: `${siteUrl}/capabilities`,
  },
};

const CAPABILITY_MATRIX = [
  {
    icon: Zap,
    service: 'Electro Technical Lab (AT LAB/SITE)',
    slug: 'electro-technical-calibration',
    sections: [
      { heading: 'Source Ranges', items: ['DC Voltage: 1 mV to 1000 V', 'DC Current: 10 µA to 10 A', 'AC Voltage: 10 mV to 1000 V', 'AC Current: 100 µA to 10 A', 'Resistance: 1 Ω to 24 MΩ', 'Frequency: 10 Hz to 10 kHz'] },
      { heading: 'Measure Ranges', items: ['DC Voltage: 1 mV to 1000 V', 'DC Current: 10 µA to 10 A', 'AC Voltage: 10 mV to 750 V', 'AC Current: 1 mA to 10 A', 'Resistance: 1 Ω to 100 MΩ', 'Frequency: 10 Hz to 10 kHz'] },
      { heading: 'Simulation Method', items: ['Indicators, Controllers & Recorders', 'Thermocouple types J, K, N, T, R, S', 'RTD (PT-100)'] },
      { heading: 'Simulation Ranges', items: ['Thermocouples: -200°C to 1700°C', 'RTD (PT-100): -200°C to 600°C', 'NABL CC-2554 Accredited Lab'] },
    ]
  },
  {
    icon: Gauge,
    service: 'Mechanical Lab (AT LAB/SITE)',
    slug: 'mechanical-calibration',
    sections: [
      { heading: 'Hydraulic Pressure', items: ['Range: 0 to 700 BAR', 'AT LAB / AT SITE calibration'] },
      { heading: 'Pneumatic Pressure', items: ['Range: -0.85 to 10 BAR', 'AT LAB / AT SITE calibration'] },
      { heading: 'Gauges & Indicators', items: ['Dial Pressure Gauges', 'Digital Pressure Gauges', 'Pressure Indicators'] },
      { heading: 'Sensors & Transmitters', items: ['Pressure Transducers', 'Pressure Transmitters'] },
    ]
  },
  {
    icon: Thermometer,
    service: 'Thermal Lab (AT LAB/SITE)',
    slug: 'thermal-calibration',
    sections: [
      { heading: 'Temperature Range', items: ['-15°C to 1200°C', 'With or without Indicator / Controller', 'Temperature Gauges'] },
      { heading: 'Sensors Covered', items: ['RTD Sensors', 'Thermocouples', 'Thermistors'] },
      { heading: 'Temperature Equipment', items: ['Temperature Baths', 'Ovens', 'Climatic Chambers'] },
      { heading: 'Equipment Range', items: ['0°C to 1000°C', 'AT LAB / AT SITE calibration'] },
    ]
  },
  {
    icon: Flame,
    service: 'Thermocouples & Industrial Heating Products',
    slug: 'thermal-calibration',
    sections: [
      { heading: 'Thermocouples', items: ['Types J, K, R, N, and S', 'Wire diameter dependent max temp'] },
      { heading: 'Immersion & Tank Heaters', items: ['Cartridge Heaters', 'Alkaline Heaters', 'Water / Oil Immersion Heaters'] },
      { heading: 'Air & Surface Heaters', items: ['Strip Heaters', 'Finned Strip Heaters', 'Air Heaters', 'Porcelain Heaters'] },
      { heading: 'Moulding & Nozzle Heaters', items: ['Band Heaters (up to 250°C)', 'Mica Nozzle Band Heaters', 'Plastic-Proof & Leaf-Proof Nozzle Band Heaters'] },
    ]
  },
];

export default async function CapabilitiesPage() {
  let services;
  try {
    services = await db.service.findMany({
      where: { status: 'ACTIVE' },
      orderBy: { createdAt: 'asc' },
    });
  } catch {
    services = [];
  }

  if (!services || services.length === 0) {
    services = getAllServices();
  }

  return (
    <div className="min-h-screen bg-black pt-32 pb-24">
      <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-7xl">

        {/* Header */}
        <div className="max-w-3xl mb-20">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-5 h-[1px] bg-white/30" />
            <span className="text-white/40 text-[10px] font-heading tracking-[0.3em] uppercase">Technical Capability</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-light text-white tracking-tight leading-tight mb-6">
            Capabilities
          </h1>
          <p className="text-lg text-secondary font-light leading-relaxed max-w-2xl">
            Can ORGI actually handle your requirement? This page answers that question with specifics.
          </p>
        </div>

        {/* Capability Matrix */}
        <div className="flex flex-col gap-16 mb-24">
          {CAPABILITY_MATRIX.map((section) => {
            const Icon = section.icon;
            return (
              <div key={section.service} className="border-t border-white/10 pt-12">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-10 h-10 border border-white/10 rounded-sm flex items-center justify-center">
                    <Icon size={18} className="text-white/40" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-heading font-light text-white">{section.service}</h2>
                    <Link href={`/services/${section.slug}`} className="text-white/30 text-xs font-heading tracking-widest uppercase hover:text-white/60 transition-colors py-2 min-h-[44px] inline-flex items-center">
                      View Service Details
                    </Link>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {section.sections.map((sub) => (
                    <div key={sub.heading}>
                      <h3 className="text-xs font-heading tracking-widest uppercase text-white/50 mb-4">{sub.heading}</h3>
                      <ul className="flex flex-col gap-2">
                        {sub.items.map((item, i) => (
                          <li key={i} className="text-secondary text-sm font-light leading-relaxed flex items-start gap-2">
                            <span className="text-white/15 mt-1.5 text-[6px]">●</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Services List */}
        {services.length > 0 && (
          <div className="mb-24">
            <h2 className="text-2xl font-heading font-light text-white mb-8 border-b border-white/10 pb-4">
              All Services
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((service) => (
                <Link
                  key={service.id}
                  href={`/services/${service.slug}`}
                  className="flex items-center justify-between p-5 border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/15 transition-all group"
                >
                  <div>
                    <h3 className="text-white text-sm font-heading tracking-wide group-hover:text-white/90 transition-colors">{service.title}</h3>
                    <p className="text-secondary text-xs font-light mt-1 line-clamp-1">{service.description}</p>
                  </div>
                  <ChevronRight size={14} className="text-white/20 group-hover:text-white/50 transition-colors shrink-0 ml-4" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="border-t border-white/10 pt-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-heading text-white mb-2">Have a technical requirement?</h3>
            <p className="text-white/50">Our engineering team will assess feasibility and respond with a solution.</p>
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
