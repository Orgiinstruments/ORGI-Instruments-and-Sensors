import { Suspense } from 'react';
import { CMSProvider } from '../context/CMSContext';
import I18nProvider from '../context/I18nProvider';
import AuthProvider from '../context/AuthProvider';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MobileActionBar from '../components/MobileActionBar';
import Analytics from '../components/Analytics';
import SmoothScroller from '../components/SmoothScroller';
import TopProgressBar from '../components/TopProgressBar';
import '../index.css';
import { getCompanyProfile } from '@/lib/companyConfig';
import { validateEnv } from '@/lib/validateEnv';

validateEnv();


const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.orgiinstrumentsandsensors.com';

export const metadata = {
  title: 'ORGI Instruments & Sensors | NABL Calibration Lab (CC-2554) in Chennai',
  description: 'ORGI Instruments & Sensors is an NABL Accredited Calibration Laboratory (CC-2554, ISO/IEC 17025:2017) in Ambattur, Chennai offering Electro Technical, Mechanical & Thermal calibration services, Thermocouples (J, K, R, N, S), and Industrial Heating Products.',
  keywords: [
    'ORGI Instruments & Sensors',
    'ORGI Instruments and Sensors',
    'NABL calibration lab Chennai',
    'NABL accredited calibration laboratory Ambattur',
    'NABL CC-2554',
    'ISO/IEC 17025:2017 calibration lab',
    'calibration services Chennai',
    'calibration lab Tamil Nadu',
    'electro technical calibration',
    'mechanical pressure calibration',
    'thermal temperature calibration',
    'on site calibration services Chennai',
    'industrial instrumentation Chennai',
    'industrial sensors manufacturer Chennai',
    'thermocouples supplier Chennai',
    'Type K thermocouple',
    'Type J thermocouple',
    'RTD PT-100 calibration',
    'industrial heaters Chennai',
    'cartridge heaters',
    'band heaters',
    'nozzle band heaters',
    'strip heaters',
    'finned strip heaters',
    'alkaline heaters',
    'water oil immersion heaters',
    'air heaters',
    'porcelain heaters',
    'measuring instruments calibration',
    'AMC calibration contracts Chennai',
  ],
  metadataBase: new URL(siteUrl),
  openGraph: {
    title: 'ORGI Instruments & Sensors | NABL Calibration Lab (CC-2554)',
    description: 'NABL Accredited Calibration Laboratory (CC-2554, ISO/IEC 17025:2017) in Ambattur, Chennai. Electro Technical, Mechanical & Thermal calibration, Thermocouples, and Industrial Heaters.',
    url: siteUrl,
    siteName: 'ORGI Instruments & Sensors',
    images: [
      {
        url: '/images/hero-bg.png',
        width: 1200,
        height: 630,
        alt: 'ORGI Instruments & Sensors',
      }
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ORGI Instruments & Sensors',
    description: 'Industrial instrumentation, measurement instruments, and calibration services.',
    images: ['/images/hero-bg.png'],
  },
  icons: {
    icon: [
      { url: '/images/orgi-logo.jpg', type: 'image/jpeg' },
    ],
    shortcut: '/images/orgi-logo.jpg',
    apple: '/images/orgi-logo.jpg',
  },
  manifest: '/manifest.json',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default async function RootLayout({ children }) {
  const company = await getCompanyProfile();

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: company.legalName,
    alternateName: company.shortName,
    url: company.websiteUrl,
    logo: `${company.websiteUrl}/images/orgi-logo.jpg`,
    description: company.description,
    ...(company.email ? { email: company.email } : {}),
    ...(company.phone ? { telephone: company.phone } : {}),
    address: {
      '@type': 'PostalAddress',
      addressCountry: company.country,
      ...(company.address ? { streetAddress: company.address } : {}),
    },
  };

  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className="font-sans">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body suppressHydrationWarning>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[200] focus:bg-white focus:text-black focus:px-4 focus:py-2 focus:rounded focus:font-heading focus:text-sm"
        >
          Skip to main content
        </a>
        <AuthProvider>
          <I18nProvider>
            <SmoothScroller>
              <CMSProvider>
                <Suspense fallback={null}>
                  <TopProgressBar />
                </Suspense>
                <Analytics />
                <Navbar contact={company} />
                <main id="main-content" className="flex-grow pb-16 md:pb-0">{children}</main>
                <Footer contact={company} />
                <MobileActionBar phone={company.phone} whatsapp={company.whatsapp || company.phone} />
                {/* Floating CTA */}
              </CMSProvider>
            </SmoothScroller>
          </I18nProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
