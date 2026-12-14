import Industries from '../../components/Industries';

export const metadata = {
  title: 'Industries We Serve | ORGI Instruments & Sensors',
  description: 'ORGI Instruments & Sensors serves industrial manufacturing, engineering, process industries, and electrical & instrumentation operations.',
  openGraph: {
    title: 'Industries We Serve | ORGI Instruments & Sensors',
    description: 'ORGI Instruments & Sensors serves industrial manufacturing, engineering, process industries, and electrical & instrumentation operations.',
    images: [{ url: '/images/hero-bg.png', width: 1200, height: 630, alt: 'ORGI Instruments & Sensors Industries' }],
    type: 'website',
  },
  alternates: {
    canonical: 'https://ORGIpvtltd.com/industries',
  },
};

export default function IndustriesPage() {
  return (
    <div className="page-wrapper">
      <Industries />
    </div>
  );
}
