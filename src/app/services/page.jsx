import Services from '../../components/Services';
import WhyChooseUs from '../../components/WhyChooseUs';
import { db } from '@/lib/db';

import { getAllServices } from '@/data/servicesData';

export const revalidate = 60;

export const metadata = {
  title: 'Our Services | ORGI Instruments & Sensors',
  description: 'Explore ORGI Instruments & Sensors services — electrical measurement calibration, temperature calibration, pressure instrument calibration, instrument testing, and technical support.',
  openGraph: {
    title: 'Our Services | ORGI Instruments & Sensors',
    description: 'Explore ORGI Instruments & Sensors services — electrical, temperature, and pressure calibration, instrument testing, and technical support.',
    images: [{ url: '/images/hero-bg.png', width: 1200, height: 630, alt: 'ORGI Instruments & Sensors Services' }],
    type: 'website',
  },
  alternates: {
    canonical: 'https://ORGIpvtltd.com/services',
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
