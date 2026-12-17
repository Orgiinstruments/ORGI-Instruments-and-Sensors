// prisma/seed.js
// Non-destructive, idempotent catalogue seed for ORGI INSTRUMENTS & SENSORS
import { PrismaClient } from '@prisma/client';
import { CORE_SERVICES } from '../src/data/servicesData.js';

const prisma = new PrismaClient();

const LEGACY_SERVICE_SLUGS = [
  'industrial-erection',
  'industrial-fabrication',
  'hydraulic-pneumatic-overhauling',
  'generator-spare-parts',
  'generator-rental',
  'air-compressor-rental',
  'turbocharger-services',
  'electrical-measurement-calibration',
  'temperature-calibration',
  'pressure-instrument-calibration',
  'instrument-testing-inspection',
  'technical-support',
  'amc',
];

async function main() {
  console.log('Synchronizing database with ORGI CATALOGUE.pdf (non-destructive)...');

  // 1. Deactivate any legacy services instead of hard-deleting referenced records
  await prisma.service.updateMany({
    where: { slug: { in: LEGACY_SERVICE_SLUGS } },
    data: { status: 'ARCHIVED' },
  });

  // 2. Upsert the three official NABL Accredited Calibration Lab (CC-2554) divisions
  for (const s of CORE_SERVICES) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: {
        title: s.title,
        description: s.description,
        content: s.content,
        scopeOfWork: s.scopeOfWork,
        processSteps: s.processSteps,
        equipment: s.equipment,
        industriesServed: s.industriesServed,
        faq: s.faq,
        status: 'ACTIVE',
      },
      create: {
        title: s.title,
        slug: s.slug,
        description: s.description,
        content: s.content,
        scopeOfWork: s.scopeOfWork,
        processSteps: s.processSteps,
        equipment: s.equipment,
        industriesServed: s.industriesServed,
        faq: s.faq,
        status: 'ACTIVE',
      },
    });
  }

  // 3. Official Company Settings (from ORGI CATALOGUE.pdf)
  const defaultContact = {
    companyName: 'ORGI INSTRUMENTS & SENSORS',
    accreditation: 'NABL Accredited Calibration Lab',
    accreditationNumber: 'CC-2554',
    email: 'orginabllab@gmail.com',
    billingEmail: 'orginabllab@gmail.com',
    phone: '+91 902569124',
    labCell: '+91 902569124',
    secondaryPhone: '',
    address: 'No. 8A, Natarajan Street, Padmavathi Srinivasan Nagar, Ambattur, Chennai – 600053',
    workingHours: '9:30 AM – 5:30 PM',
    bankBeneficiary: 'ORGI INSTRUMENTS & SENSORS',
    jurisdiction: 'Competent Courts in Chennai, Tamil Nadu, India',
  };

  await prisma.setting.upsert({
    where: { key: 'CONTENT_CONTACT' },
    update: { value: JSON.stringify(defaultContact), type: 'JSON' },
    create: { key: 'CONTENT_CONTACT', value: JSON.stringify(defaultContact), type: 'JSON' },
  });

  const stringSettings = [
    ['companyName', 'ORGI INSTRUMENTS & SENSORS'],
    ['contactEmail', 'orginabllab@gmail.com'],
    ['billingEmail', 'orginabllab@gmail.com'],
    ['contactPhone', '+91 902569124'],
    ['contactAddress', 'No. 8A, Natarajan Street, Padmavathi Srinivasan Nagar, Ambattur, Chennai – 600053'],
  ];

  for (const [key, value] of stringSettings) {
    await prisma.setting.upsert({
      where: { key },
      update: { value, type: 'STRING' },
      create: { key, value, type: 'STRING' },
    });
  }

  console.log('Database synchronized cleanly with ORGI CATALOGUE.pdf.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
