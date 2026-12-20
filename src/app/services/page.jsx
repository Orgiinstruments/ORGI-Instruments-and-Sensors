import Services from '../../components/Services';
import WhyChooseUs from '../../components/WhyChooseUs';
import { db } from '@/lib/db';

import { getAllServices } from '@/data/servicesData';

export const revalidate = 60;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://orgiinstrumentsandsensors.vercel.app';

export const metadata = {
  title: 'Calibration Services (CC-2554) | ORGI INSTRUMENTS & SENSORS',
  description: 'NABL Accredited Calibration Laboratory (CC-2554) offering Electro Technical Calibration, Mechanical Calibration, and Thermal Calibration AT LAB/SITE.',
  openGraph: {
    title: 'Calibration Services (CC-2554) | ORGI INSTRUMENTS & SENSORS',
    description: 'Electro Technical, Mechanical, and Thermal Calibration services AT LAB/SITE (CC-2554).',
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
