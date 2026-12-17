/**
 * Authoritative fallback repository for ORGI Instruments & Sensors core services.
 * Ensures the website renders complete, high-fidelity instrumentation & calibration service data
 * even when the database is offline or during cold static site generation.
 */

export const CORE_SERVICES = [
  {
    id: 'svc-01',
    title: 'Electrical Measurement Calibration',
    slug: 'electrical-measurement-calibration',
    labDivision: 'Electro Technical Lab',
    accreditation: 'NABL Accredited Calibration Lab (CC-2554)',
    labImage: '/images/catalogue/electro-lab.jpg',
    instrumentImage: '/images/catalogue/electro-instruments.jpg',
    description: 'NABL accredited Electro Technical Calibration (AT LAB / AT SITE — Source & Measure) across DC/AC Voltage, DC/AC Current, Resistance, Frequency, and Simulation Method for Thermocouples and RTD (PT-100).',
    content: 'ORGI Instruments & Sensors operates an NABL Accredited Electro Technical Calibration Lab (CC-2554) offering both AT LAB/SITE-SOURCE and AT LAB/SITE-MEASURE calibration. We calibrate digital multimeters, clamp meters, panel indicators, controllers, recorders, and electrical test instruments.',
    calibrationTables: [
      {
        heading: 'AT LAB/SITE — SOURCE',
        columns: ['S.No.', 'Calibration Parameter', 'Range'],
        rows: [
          ['1', 'DC Voltage', '1 mV to 1000 V'],
          ['2', 'DC Current', '10 µA to 10 A'],
          ['3', 'AC Voltage', '10 mV to 1000 V'],
          ['4', 'AC Current', '100 µA to 10 A'],
          ['5', 'Resistance', '1 Ω to 24 MΩ'],
          ['6', 'Frequency', '10 Hz to 10 kHz'],
          ['7', 'Simulation Method — Indicators / Controllers / Recorders for Thermocouple types (J, K, N, T, R, S) & RTD (PT-100)', 'Thermocouples: -200°C to 1700°C | RTD (PT-100): -200°C to 600°C'],
        ],
      },
      {
        heading: 'AT LAB/SITE — MEASURE',
        columns: ['S.No.', 'Calibration Parameter', 'Range'],
        rows: [
          ['1', 'DC Voltage', '1 mV to 1000 V'],
          ['2', 'DC Current', '10 µA to 10 A'],
          ['3', 'AC Voltage', '10 mV to 750 V'],
          ['4', 'AC Current', '1 mA to 10 A'],
          ['5', 'Resistance', '1 Ω to 100 MΩ'],
          ['6', 'Frequency', '10 Hz to 10 kHz'],
          ['7', 'Simulation Method — Indicators / Controllers / Recorders for Thermocouple types (J, K, N, T, R, S) & RTD (PT-100)', 'Thermocouples: -200°C to 1700°C | RTD (PT-100): -200°C to 600°C'],
        ],
      },
    ],
    scopeOfWork: JSON.stringify([
      'Digital & analog multimeter calibration',
      'Clamp meter & earth tester calibration',
      'Insulation resistance tester verification',
      'Process loop & multifunction calibrator checks',
      'Panel meter & ammeter/voltmeter calibration',
      'Detailed calibration & test reporting'
    ]),
    processSteps: JSON.stringify([
      'Instrument Receiving & Visual Inspection',
      'Pre-Calibration Functional Check',
      'Reference Standard Comparison',
      'Multi-Point Measurement Verification',
      'Adjustment (where applicable)',
      'Calibration Report & Documentation'
    ]),
    equipment: JSON.stringify([
      'Multifunction Electrical Calibrators',
      'Precision Reference Multimeters',
      'Standard Resistors & Shunts',
      'High-Voltage Insulation Test Standards'
    ]),
    industriesServed: JSON.stringify(['Industrial Manufacturing', 'Engineering', 'Process Industries', 'Electrical & Instrumentation']),
    faq: JSON.stringify([
      { question: 'What electrical instruments can be calibrated?', a: 'We calibrate multimeters, clamp meters, insulation testers, earth testers, panel meters, and process calibrators.' },
      { question: 'How do I schedule an electrical calibration?', a: 'Contact our Ambattur, Chennai laboratory via phone, WhatsApp, or the online enquiry form with your instrument list.' }
    ]),
  },
  {
    id: 'svc-02',
    title: 'Temperature Calibration',
    slug: 'temperature-calibration',
    labDivision: 'Thermal Lab',
    accreditation: 'NABL Accredited Calibration Lab (CC-2554)',
    labImage: '/images/catalogue/thermal-lab.jpg',
    instrumentImage: '/images/catalogue/thermal-sensors.jpg',
    description: 'NABL accredited Thermal Calibration (AT LAB / AT SITE) from -15°C to 1200°C for RTD sensors, thermocouples, thermistors, temperature gauges, indicators, controllers, and 0°C to 1000°C for temperature baths, ovens, and climatic chambers.',
    content: 'ORGI Instruments & Sensors operates an NABL Accredited Thermal Calibration Lab (CC-2554) providing AT LAB and AT SITE thermal calibration. We calibrate temperature sensors (RTD Sensors, Thermocouples, Thermistors) with or without Indicator / Controller and Temperature Gauges, as well as Temperature Baths, Ovens, and Climatic Chambers.',
    calibrationTables: [
      {
        heading: 'Field: Thermal Calibration — AT LAB/SITE',
        columns: ['S.No.', 'Quantity Measured / Instruments', 'Range'],
        rows: [
          ['1', 'Temperature — Temperature Sensors (RTD Sensors, Thermocouples, Thermistors) with or without Indicator / Controller and Temperature Gauges', '-15°C to 1200°C'],
          ['2', 'Temperature Equipment — Temperature Baths, Ovens, Climatic Chambers', '0°C to 1000°C'],
        ],
      },
    ],
    scopeOfWork: JSON.stringify([
      'RTD (Pt100 / Pt1000) sensor calibration',
      'Thermocouple (Type J, K, T, R, S) verification',
      'Digital temperature controller & indicator calibration',
      'Temperature transmitter loop verification',
      'Dry-well & comparison bath testing',
      'Thermal measurement uncertainty evaluation'
    ]),
    processSteps: JSON.stringify([
      'Sensor & Controller Inspection',
      'Thermal Stabilization',
      'Multi-Point Temperature Comparison',
      'Deviation & Error Recording',
      'Calibration Report Generation'
    ]),
    equipment: JSON.stringify([
      'Dry-Block Temperature Calibrators',
      'Reference Standard PRT / RTD Sensors',
      'Precision Temperature Readout Indicators',
      'Thermocouple Reference Simulators'
    ]),
    industriesServed: JSON.stringify(['Industrial Manufacturing', 'Process Industries', 'Engineering', 'Electrical & Instrumentation']),
    faq: JSON.stringify([
      { question: 'Do you calibrate both sensors and controllers?', a: 'Yes, we calibrate RTDs, thermocouples, digital temperature controllers, and temperature indicators.' },
      { question: 'Can we send instruments to your Chennai lab?', a: 'Yes, instruments can be dropped off or shipped to our facility in Ambattur, Chennai during working hours (9:30 AM – 5:30 PM).' }
    ]),
  },
  {
    id: 'svc-03',
    title: 'Pressure Instrument Calibration',
    slug: 'pressure-instrument-calibration',
    labDivision: 'Mechanical Lab',
    accreditation: 'NABL Accredited Calibration Lab (CC-2554)',
    labImage: '/images/catalogue/mechanical-lab.jpg',
    instrumentImage: '/images/catalogue/pressure-gauges.jpg',
    description: 'NABL accredited Mechanical Pressure Calibration (AT LAB / AT SITE) covering Hydraulic Pressure (0 to 700 BAR) and Pneumatic Pressure (-0.85 to 10 BAR) for dial/digital gauges, indicators, transducers, and transmitters.',
    content: 'ORGI Instruments & Sensors operates an NABL Accredited Mechanical Calibration Lab (CC-2554) providing AT LAB and AT SITE Hydraulic and Pneumatic pressure calibration for Dial Pressure Gauges, Digital Pressure Gauges, Pressure Indicators, Pressure Transducers, and Pressure Transmitters.',
    calibrationTables: [
      {
        heading: 'Field: Mechanical Calibration — AT LAB/SITE',
        columns: ['S.No.', 'Quantity Measured / Instruments', 'Range'],
        rows: [
          ['1', 'Pressure Hydraulic — Dial Pressure Gauges, Digital Pressure Gauges, Pressure Indicators, Pressure Transducers, Pressure Transmitters', '0 to 700 BAR'],
          ['2', 'Pressure Pneumatic — Dial Pressure Gauges, Digital Pressure Gauges, Pressure Indicators, Pressure Transducers, Pressure Transmitters', '-0.85 to 10 BAR'],
        ],
      },
    ],
    scopeOfWork: JSON.stringify([
      'Analog & digital pressure gauge calibration',
      'Pressure & differential pressure transmitter calibration',
      'Vacuum & compound gauge verification',
      'Pressure switch setpoint testing',
      'Zero & span verification',
      'Hysteresis & repeatability checks'
    ]),
    processSteps: JSON.stringify([
      'Port & Thread Inspection',
      'Leakage & Zero Check',
      'Ascending & Descending Pressure Points',
      'Deviation Calculation',
      'Calibration Documentation'
    ]),
    equipment: JSON.stringify([
      'Hydraulic & Pneumatic Pressure Comparators',
      'Digital Reference Pressure Gauges',
      'Precision Pressure Controllers',
      'Vacuum Reference Standards'
    ]),
    industriesServed: JSON.stringify(['Process Industries', 'Industrial Manufacturing', 'Engineering', 'Electrical & Instrumentation']),
    faq: JSON.stringify([
      { question: 'What pressure instruments do you cover?', a: 'We calibrate analog pressure gauges, digital gauges, vacuum gauges, and industrial pressure transmitters.' },
      { question: 'How often should pressure gauges be calibrated?', a: 'Calibration intervals depend on process criticality and operating conditions; we can help establish a suitable schedule.' }
    ]),
  },
  {
    id: 'svc-04',
    title: 'Instrument Testing & Inspection',
    slug: 'instrument-testing-inspection',
    description: 'Comprehensive functional testing, diagnostic inspection, and performance verification for industrial measurement instruments and sensors.',
    content: 'ORGI Instruments & Sensors conducts structured testing and inspection of industrial instrumentation to identify drift, sensor faults, and signal inaccuracies before they impact production.',
    scopeOfWork: JSON.stringify([
      'Incoming instrument functional testing',
      'Signal output & loop integrity checks (4–20 mA, 0–10 V)',
      'Sensor continuity & insulation verification',
      'Controller relay & alarm output testing',
      'Pre-commissioning instrument verification'
    ]),
    processSteps: JSON.stringify([
      'Visual & Mechanical Inspection',
      'Electrical & Signal Testing',
      'Functional Simulation',
      'Diagnostic Reporting'
    ]),
    equipment: JSON.stringify([
      'Loop Calibrators',
      'Signal Generators & Simulators',
      'Digital Storage Oscilloscopes',
      'Benchtop Power Supplies'
    ]),
    industriesServed: JSON.stringify(['Industrial Manufacturing', 'Engineering', 'Process Industries', 'Electrical & Instrumentation']),
    faq: JSON.stringify([
      { question: 'Can you test faulty sensors or controllers?', a: 'Yes, we perform diagnostic testing on temperature sensors, controllers, transmitters, and electrical meters to determine serviceability.' }
    ]),
  },
  {
    id: 'svc-05',
    title: 'Technical Support & Field Service',
    slug: 'technical-support',
    description: 'Application guidance, instrument selection assistance, and technical support for industrial measurement and control systems.',
    content: 'ORGI Instruments & Sensors supports engineering and maintenance teams with practical technical guidance on instrument selection, sensor compatibility, and measurement troubleshooting.',
    scopeOfWork: JSON.stringify([
      'Instrument selection & application support',
      'Sensor & controller compatibility guidance',
      'Measurement troubleshooting & consultation',
      'On-site technical assistance (as scheduled)'
    ]),
    processSteps: JSON.stringify([
      'Requirement Consultation',
      'Application & Range Review',
      'Instrument Recommendation',
      'Post-Deployment Support'
    ]),
    equipment: JSON.stringify([
      'Portable Field Calibrators',
      'Handheld Diagnostic Meters',
      'Loop Testing Kits'
    ]),
    industriesServed: JSON.stringify(['Industrial Manufacturing', 'Engineering', 'Process Industries', 'Electrical & Instrumentation']),
    faq: JSON.stringify([
      { question: 'How can I reach technical support?', a: 'Call or WhatsApp us at 9444386671 or 9364460299, or email orginabllab@gmail.com.' }
    ]),
  },
  {
    id: 'svc-06',
    title: 'Annual Calibration Contracts (AMC)',
    slug: 'amc',
    description: 'Scheduled periodic calibration and instrument health tracking to keep your plant measurement systems compliant and reliable.',
    content: 'ORGI Instruments & Sensors offers structured Annual Calibration & Maintenance Contracts (AMC) tailored to your plant instrument inventory, helping you avoid overdue calibrations and unexpected measurement drift.',
    scopeOfWork: JSON.stringify([
      'Scheduled periodic calibration cycles',
      'Instrument inventory & due-date tracking',
      'Priority laboratory turnaround',
      'Consolidated calibration records'
    ]),
    processSteps: JSON.stringify([
      'Instrument List & Scope Review',
      'Schedule Planning',
      'Periodic Calibration Execution',
      'Recordkeeping & Renewal'
    ]),
    equipment: JSON.stringify([
      'Full Laboratory Calibration Suite',
      'Asset Tracking & Reporting System'
    ]),
    industriesServed: JSON.stringify(['Industrial Manufacturing', 'Process Industries', 'Engineering', 'Electrical & Instrumentation']),
    faq: JSON.stringify([
      { question: 'How do we set up an AMC?', a: 'Share your instrument list and preferred calibration frequency with our team, and we will prepare a tailored service schedule.' }
    ]),
  }
];

export function getAllServices() {
  return CORE_SERVICES;
}

export function getServiceBySlug(slug) {
  return CORE_SERVICES.find((s) => s.slug === slug) || null;
}
