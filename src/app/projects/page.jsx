import ProjectsGallery from '../../components/ProjectsGallery';
import TrustSection from '../../components/TrustSection';
import { db } from '@/lib/db';
import { DEFAULT_PROJECTS } from '@/data/projectsData';

export const revalidate = 60;

export const metadata = {
  title: 'Projects | ORGI Instruments & Sensors',
  description: 'View ORGI project portfolio — industrial fabrication, erection, maintenance, power, and hydraulic projects across Tamil Nadu and South India.',
  openGraph: {
    title: 'Projects | ORGI Instruments & Sensors',
    description: 'View ORGI project portfolio — industrial fabrication, erection, maintenance, power, and hydraulic projects across Tamil Nadu and South India.',
    url: 'https://ORGIpvtltd.com/projects',
    images: [{ url: '/images/hero-bg.png', width: 1200, height: 630, alt: 'ORGI Projects' }],
    type: 'website',
  },
  alternates: {
    canonical: 'https://ORGIpvtltd.com/projects',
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
