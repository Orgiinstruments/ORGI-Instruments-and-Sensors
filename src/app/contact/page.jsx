import Contact from '../../components/Contact';
import { db } from '@/lib/db';
import { getCompanyProfile } from '@/lib/companyConfig';
import { getAllServices } from '@/data/servicesData';

export const revalidate = 60;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://orgiinstrumentsandsensors.vercel.app';

export const metadata = {
  title: 'Contact Us | ORGI Instruments & Sensors',
  description: 'Request a quotation or technical consultation from ORGI Instruments & Sensors. Phone, email, WhatsApp, and online RFQ form available.',
  openGraph: {
    title: 'Contact Us | ORGI Instruments & Sensors',
    description: 'Request a quotation or technical consultation from ORGI Instruments & Sensors. Phone, email, WhatsApp, and online RFQ form available.',
    url: `${siteUrl}/contact`,
    images: [{ url: '/images/hero-bg.png', width: 1200, height: 630, alt: 'Contact ORGI' }],
    type: 'website',
  },
  alternates: {
    canonical: `${siteUrl}/contact`,
  },
};

export default async function ContactPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const initialServiceSlug = resolvedParams?.service || '';
  const initialEquipmentSlug = resolvedParams?.equipment || '';
  const initialIndustrySlug = resolvedParams?.industry || '';
  const initialProjectTitle = resolvedParams?.project || '';

  let services;
  let initialService = '';
  let initialDescription = '';
  let prefillEquipment = null;
  let company = await getCompanyProfile();

  // Equipment lookup if provided
  if (initialEquipmentSlug) {
    const { getEquipmentBySlug } = await import('@/lib/equipmentData');
    const eq = getEquipmentBySlug(initialEquipmentSlug);
    if (eq) {
      prefillEquipment = eq;
      initialDescription = `Inquiry regarding ${eq.title} (${eq.capacityRange}). Scope of requirement: `;
    }
  } else if (initialProjectTitle) {
    initialDescription = `Inquiry regarding project execution: ${initialProjectTitle}. `;
  } else if (initialIndustrySlug) {
    initialDescription = `Inquiry regarding industrial solutions for sector: ${initialIndustrySlug.replace(/-/g, ' ').toUpperCase()}. `;
  }

  try {
    services = await db.service.findMany({
      where: { status: 'ACTIVE' },
      select: { title: true, slug: true }
    });
  } catch {
    services = [];
  }

  if (!services || services.length === 0) {
    services = getAllServices().map(s => ({ title: s.title, slug: s.slug }));
  }

  if (initialServiceSlug) {
    initialService = services.find(s => s.slug === initialServiceSlug)?.title || '';
  } else if (prefillEquipment) {
    const categoryToServiceSlug = {
      'temperature-control': 'temperature-calibration',
      'temperature-sensors': 'temperature-calibration',
      'pressure-instruments': 'pressure-instrument-calibration',
      'electrical-measurement': 'electrical-measurement-calibration',
    };
    const mappedSlug = categoryToServiceSlug[prefillEquipment.category];
    initialService = services.find(s => s.slug === mappedSlug)?.title || '';
  }

  return (
    <div className="page-wrapper">
      <Contact 
        services={services} 
        content={company} 
        initialService={initialService}
        initialDescription={initialDescription}
        prefillEquipment={prefillEquipment}
      />
    </div>
  );
}
