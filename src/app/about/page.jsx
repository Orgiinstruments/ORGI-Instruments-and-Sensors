import About from '../../components/About';
import VisionMission from '../../components/VisionMission';
import QualitySafety from '../../components/QualitySafety';
import CompanyResources from '../../components/CompanyResources';
import { db } from '@/lib/db';

export const revalidate = 60;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.orgiinstrumentsandsensors.com';

export const metadata = {
  title: 'About Us | ORGI Instruments & Sensors — NABL Lab CC-2554 Chennai',
  description: 'Learn about ORGI Instruments & Sensors, an NABL Accredited Calibration Laboratory (CC-2554, ISO/IEC 17025:2017) in Ambattur, Chennai serving industrial manufacturing and engineering sectors.',
  keywords: [
    'about ORGI Instruments and Sensors',
    'NABL calibration lab Ambattur Chennai',
    'ISO/IEC 17025:2017 calibration laboratory',
    'industrial instrumentation company Chennai',
    'CC-2554 calibration lab',
  ],
  alternates: { canonical: `${siteUrl}/about` },
  openGraph: {
    title: 'About Us | ORGI Instruments & Sensors',
    description: 'NABL Accredited Calibration Laboratory (CC-2554, ISO/IEC 17025:2017) in Ambattur, Chennai.',
    images: [{ url: '/images/hero-bg.png', width: 1200, height: 630, alt: 'About ORGI Instruments & Sensors' }],
    type: 'website',
  },
};

export default async function AboutPage() {
  let aboutContent = null;
  let certifications = [];

  try {
    const [settings, certs] = await Promise.all([
      db.setting.findMany({ where: { key: 'CONTENT_ABOUT' } }),
      db.certification.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    aboutContent = settings.length > 0 && settings[0].value 
      ? (() => { try { return JSON.parse(settings[0].value); } catch { return null; } })()
      : null;
    certifications = certs || [];
  } catch {
    // DB unavailable — render with defaults
  }

  return (
    <div className="page-wrapper">
      <About content={aboutContent} />
      <VisionMission />
      <QualitySafety />
      <CompanyResources certifications={certifications} />
    </div>
  );
}
