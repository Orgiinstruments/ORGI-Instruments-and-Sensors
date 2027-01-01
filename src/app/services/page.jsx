import Services from '../../components/Services';
import WhyChooseUs from '../../components/WhyChooseUs';
import { db } from '@/lib/db';

import { getAllServices } from '@/data/servicesData';

export const revalidate = 60;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.orgiinstrumentsandsensors.com';

export const metadata = {
  title: 'NABL Calibration Services (CC-2554) | Electro Technical, Mechanical & Thermal — Chennai',
  description: 'NABL Accredited Calibration Laboratory (CC-2554, ISO/IEC 17025:2017) offering Electro Technical, Mechanical (Hydraulic & Pneumatic Pressure), and Thermal Calibration AT LAB & AT SITE in Chennai and Tamil Nadu.',
  keywords: [
    'NABL calibration services Chennai',
    'electro technical calibration Chennai',
    'mechanical calibration Chennai',
    'pressure gauge calibration Chennai',
    'thermal calibration Chennai',
    'temperature sensor calibration',
    'multimeter calibration',
    'clamp meter calibration',
    'RTD PT-100 calibration',
    'thermocouple calibration',
    'climatic chamber validation',
    'oven furnace calibration',
    'on site calibration Ambattur',
    'AMC calibration contract Chennai',
  ],
  openGraph: {
    title: 'NABL Calibration Services (CC-2554) | ORGI Instruments & Sensors',
    description: 'Electro Technical, Mechanical, and Thermal Calibration services AT LAB/SITE (CC-2554, ISO/IEC 17025:2017).',
    images: [{ url: '/images/hero-bg.png', width: 1200, height: 630, alt: 'ORGI INSTRUMENTS & SENSORS Calibration Services' }],
    type: 'website',
  },
  alternates: {
    canonical: `${siteUrl}/services`,
  },
};

export default async function ServicesPage() {
  let services;
  try {
    services = await db.service.findMany({
      where: { status: 'ACTIVE' },
      orderBy: { createdAt: 'asc' }
    });
  } catch {
    services = [];
  }

  if (!services || services.length === 0) {
    services = getAllServices();
  }

  return (
    <div className="page-wrapper pt-20">
      <Services services={services} />
      <WhyChooseUs />
    </div>
  );
}
