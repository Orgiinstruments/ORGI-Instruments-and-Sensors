import EquipmentCatalogView from '@/components/EquipmentCatalogView';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://orgiinstrumentsandsensors.vercel.app';

export const metadata = {
  title: 'Thermocouples & Industrial Heating Products | ORGI INSTRUMENTS & SENSORS',
  description: 'Explore all ten product categories from ORGI INSTRUMENTS & SENSORS — Thermocouples (Types J, K, R, N, S) and Cartridge, Alkaline, Strip, Water/Oil Immersion, Air, Porcelain, Finned Strip, Band, and Nozzle Band Heaters.',
  openGraph: {
    title: 'Thermocouples & Industrial Heating Products | ORGI INSTRUMENTS & SENSORS',
    description: 'Explore Thermocouples and all nine Industrial Heating Products from ORGI INSTRUMENTS & SENSORS.',
    images: [{ url: '/images/hero-bg.png', width: 1200, height: 630, alt: 'ORGI INSTRUMENTS & SENSORS Products' }],
    type: 'website',
  },
  alternates: { canonical: `${siteUrl}/equipment` },
};

export default function EquipmentPage() {
  return <EquipmentCatalogView />;
}
