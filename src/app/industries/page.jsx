import Industries from '../../components/Industries';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://orgiinstrumentsandsensors.vercel.app';

export const metadata = {
  title: 'Industries We Serve | ORGI INSTRUMENTS & SENSORS',
  description: 'ORGI INSTRUMENTS & SENSORS serves industrial manufacturing, engineering, process industries, and electrical & instrumentation operations.',
  openGraph: {
    title: 'Industries We Serve | ORGI INSTRUMENTS & SENSORS',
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
