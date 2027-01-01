import Industries from '../../components/Industries';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.orgiinstrumentsandsensors.com';

export const metadata = {
  title: 'Industries Served | Calibration & Sensors for Manufacturing, Engineering & Process',
  description: 'ORGI Instruments & Sensors supports industrial manufacturing, engineering, process industries, and electrical & instrumentation teams with NABL calibration (CC-2554), thermocouples, and industrial heaters.',
  keywords: [
    'industrial manufacturing calibration Chennai',
    'process industries instrumentation',
    'engineering calibration services',
    'electrical and instrumentation calibration',
    'factory calibration lab Tamil Nadu',
  ],
  openGraph: {
    title: 'Industries We Serve | ORGI Instruments & Sensors',
    description: 'ORGI INSTRUMENTS & SENSORS serves industrial manufacturing, engineering, process industries, and electrical & instrumentation operations.',
    images: [{ url: '/images/hero-bg.png', width: 1200, height: 630, alt: 'ORGI INSTRUMENTS & SENSORS Industries' }],
    type: 'website',
  },
  alternates: {
    canonical: `${siteUrl}/industries`,
  },
};

export default function IndustriesPage() {
  return (
    <div className="page-wrapper">
      <Industries />
    </div>
  );
}
