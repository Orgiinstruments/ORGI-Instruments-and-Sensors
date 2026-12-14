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
    description: 'Precision calibration for digital multimeters, clamp meters, insulation testers, process calibrators, and electrical measurement instruments.',
    content: 'ORGI Instruments & Sensors provides electrical measurement calibration services to support industrial quality control, maintenance, and testing operations. We verify accuracy across voltage, current, resistance, frequency, and continuity parameters.',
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
    description: 'Accurate calibration for RTDs, thermocouples, digital temperature controllers, indicators, and industrial temperature sensors.',
    content: 'ORGI Instruments & Sensors offers temperature measurement and calibration services for industrial sensors, controllers, and indicators. Our procedures help ensure reliable thermal monitoring across manufacturing and process operations.',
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
    description: 'Reliable calibration for analog and digital pressure gauges, pressure transmitters, vacuum gauges, and differential pressure instruments.',
    content: 'ORGI Instruments & Sensors provides pressure measurement calibration for industrial gauges, transmitters, and switches. Accurate pressure monitoring is essential for plant safety, process efficiency, and equipment reliability.',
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
