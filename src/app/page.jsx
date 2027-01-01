import Hero from '../components/Hero';
import TrustSection from '../components/TrustSection';
import Services from '../components/Services';
import EngineeringWorkflow from '../components/EngineeringWorkflow';
import Industries from '../components/Industries';
import ProjectsGallery from '../components/ProjectsGallery';
import ServiceFinder from '../components/ServiceFinder';
import WhyChooseUs from '../components/WhyChooseUs';
import ClientLogos from '../components/ClientLogos';
import Testimonials from '../components/Testimonials';
import { db } from '@/lib/db';
import { DEFAULT_PROJECTS } from '@/data/projectsData';
import { getAllServices } from '@/data/servicesData';

export const revalidate = 60;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.orgiinstrumentsandsensors.com';

export const metadata = {
  title: 'ORGI Instruments & Sensors | NABL Calibration Lab (CC-2554) & Industrial Sensors Chennai',
  description: 'NABL Accredited Calibration Laboratory (CC-2554, ISO/IEC 17025:2017) in Ambattur, Chennai providing Electro Technical, Mechanical (Pressure), and Thermal calibration AT LAB/SITE, plus Thermocouples and Industrial Heating Products.',
  keywords: [
    'ORGI Instruments and Sensors',
    'NABL calibration lab Chennai',
    'calibration lab Ambattur',
    'CC-2554 NABL lab',
    'ISO 17025 calibration lab Chennai',
    'sensors and instruments Chennai',
    'thermocouples and industrial heaters',
  ],
  openGraph: {
    title: 'ORGI Instruments & Sensors | NABL Calibration Lab (CC-2554)',
    description: 'Precision in Measurement. Confidence in Every Result. NABL Accredited Calibration Laboratory (CC-2554) in Ambattur, Chennai — calibration services, thermocouples, and industrial heaters.',
    url: siteUrl,
    siteName: 'ORGI Instruments & Sensors',
    images: [{ url: '/images/hero-bg.png', width: 1200, height: 630, alt: 'ORGI Instruments & Sensors' }],
    locale: 'en_IN',
    type: 'website',
  },
  alternates: {
    canonical: siteUrl,
  },
};

let homeDataCache = null;
let homeDataCacheTime = 0;

async function getHomePageData() {
  if (homeDataCache && Date.now() - homeDataCacheTime < 60000) {
    return homeDataCache;
  }
  let projects = [], services = [], settings = [], clients = [], testimonials = [];
  try {
    [projects, services, settings, clients, testimonials] = await Promise.all([
      db.project.findMany({
        where: { status: { not: 'DISABLED' } },
        orderBy: { createdAt: 'desc' }
      }),
      db.service.findMany({
        where: { status: 'ACTIVE' },
        orderBy: { createdAt: 'asc' }
      }),
      db.setting.findMany({
        where: { 
          OR: [
            { key: { startsWith: 'stats_' } },
            { key: 'CONTENT_HOMEPAGE' }
          ]
        }
      }),
      db.client.findMany(),
      db.testimonial.findMany(),
    ]);
  } catch {
    // DB unavailable — render with empty data
  }

  homeDataCache = { projects, services, settings, clients, testimonials };
  homeDataCacheTime = Date.now();
  return homeDataCache;
}

export default async function HomePage() {
  const { projects, services, settings, clients, testimonials } = await getHomePageData();

  const homepageContent = settings.find(s => s.key === 'CONTENT_HOMEPAGE')?.value 
    ? (() => { try { return JSON.parse(settings.find(s => s.key === 'CONTENT_HOMEPAGE').value); } catch { return null; } })()
    : null;

  const displayProjects = projects && projects.length > 0 ? projects : DEFAULT_PROJECTS;
  const displayServices = services && services.length > 0 ? services : getAllServices();

  return (
    <>
      <Hero content={homepageContent} />
      <TrustSection />
      <Services services={displayServices} />
      <EngineeringWorkflow />
      <Industries />
      <ProjectsGallery projects={displayProjects} />
      <Testimonials testimonials={testimonials} />
      <ClientLogos clients={clients} />
      <WhyChooseUs />
      <ServiceFinder services={displayServices} />
    </>
  );
}
