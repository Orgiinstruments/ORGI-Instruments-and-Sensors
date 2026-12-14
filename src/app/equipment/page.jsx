import EquipmentCatalogView from '@/components/EquipmentCatalogView';

export const metadata = {
  title: 'Products & Instrumentation Catalog | ORGI Instruments & Sensors',
  description: 'Explore industrial instrumentation & measurement products from ORGI Instruments & Sensors — temperature controllers, sensors, pressure transmitters, gauges, and electrical instruments.',
  openGraph: {
    title: 'Products & Instrumentation Catalog | ORGI Instruments & Sensors',
    description: 'Explore industrial instrumentation & measurement products from ORGI Instruments & Sensors.',
    images: [{ url: '/images/hero-bg.png', width: 1200, height: 630, alt: 'ORGI Instruments & Sensors Products' }],
    type: 'website',
  },
  alternates: { canonical: 'https://ORGIpvtltd.com/equipment' },
};

export default function EquipmentPage() {
  return <EquipmentCatalogView />;
}
