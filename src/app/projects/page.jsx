import ProjectsGallery from '../../components/ProjectsGallery';
import TrustSection from '../../components/TrustSection';
import { db } from '@/lib/db';
import { DEFAULT_PROJECTS } from '@/data/projectsData';

export const revalidate = 60;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://orgiinstrumentsandsensors.vercel.app';

export const metadata = {
  title: 'Projects & Capabilities | ORGI INSTRUMENTS & SENSORS',
  description: 'ORGI INSTRUMENTS & SENSORS — NABL Accredited Calibration Laboratory (CC-2554) capabilities across Electro Technical, Mechanical, and Thermal Calibration, Thermocouples, and Industrial Heating Products.',
  openGraph: {
    title: 'Projects & Capabilities | ORGI INSTRUMENTS & SENSORS',
    description: 'NABL Accredited Calibration Laboratory (CC-2554) capabilities across Electro Technical, Mechanical, and Thermal Calibration.',
    url: `${siteUrl}/projects`,
    images: [{ url: '/images/hero-bg.png', width: 1200, height: 630, alt: 'ORGI Projects & Capabilities' }],
    type: 'website',
  },
  alternates: {
    canonical: `${siteUrl}/projects`,
  },
};

export default async function ProjectsPage() {
  let projects = [];
  try {
    projects = await db.project.findMany({
      where: { status: { not: 'DISABLED' } },
      orderBy: { createdAt: 'desc' }
    });
  } catch {
    // DB unavailable — render with empty projects
  }

  const displayProjects = projects && projects.length > 0 ? projects : DEFAULT_PROJECTS;

  return (
    <div className="pt-24 bg-primary min-h-screen">
      <ProjectsGallery projects={displayProjects} />
      <TrustSection />
    </div>
  );
}
