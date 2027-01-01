import EquipmentCatalogView from '@/components/EquipmentCatalogView';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.orgiinstrumentsandsensors.com';

export const metadata = {
  title: 'Thermocouples & Industrial Heaters Supplier Chennai | ORGI Instruments & Sensors',
  description: 'Industrial sensors and heating products from ORGI Instruments & Sensors: Thermocouples (Types J, K, R, N, S) and Cartridge, Alkaline, Strip, Water/Oil Immersion, Air, Porcelain, Finned Strip, Band, and Nozzle Band Heaters.',
  keywords: [
    'thermocouples supplier Chennai',
    'industrial temperature sensors',
    'Type K thermocouple',
    'Type J thermocouple',
    'Type R thermocouple',
    'Type N thermocouple',
    'Type S thermocouple',
    'cartridge heaters Chennai',
    'alkaline heaters',
    'strip heaters',
    'water oil immersion heaters',
    'industrial air heaters',
    'porcelain heaters',
    'finned strip heaters',
    'band heaters Chennai',
    'nozzle band heaters',
    'industrial heating products Tamil Nadu',
  ],
  openGraph: {
    title: 'Thermocouples & Industrial Heating Products | ORGI Instruments & Sensors',
    description: 'Explore Thermocouples (Types J, K, R, N, S) and all nine Industrial Heating Products from ORGI Instruments & Sensors.',
    images: [{ url: '/images/hero-bg.png', width: 1200, height: 630, alt: 'ORGI INSTRUMENTS & SENSORS Products' }],
    type: 'website',
  },
  alternates: { canonical: `${siteUrl}/equipment` },
};

export default function EquipmentPage() {
  return <EquipmentCatalogView />;
}
