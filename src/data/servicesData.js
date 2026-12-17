/**
 * Authoritative ORGI INSTRUMENTS & SENSORS Calibration Divisions
 * Derived exclusively from ORGI CATALOGUE.pdf (Pages 1 & 2).
 */

export const CORE_SERVICES = [
  {
    id: 'svc-01',
    title: 'Electro Technical Calibration',
    slug: 'electro-technical-calibration',
    labDivision: 'Electro Technical Lab',
    accreditation: 'NABL Accredited Calibration Lab (CC-2554)',
    labImage: '/images/catalogue/electro-lab.jpg',
    instrumentImage: '/images/catalogue/electro-instruments.jpg',
    description: 'NABL accredited Electro Technical Calibration (CC-2554) offered AT LAB/SITE for both SOURCE and MEASURE modes across DC/AC Voltage, DC/AC Current, Resistance, Frequency, and Simulation Method.',
    content: 'ORGI INSTRUMENTS & SENSORS operates an NABL Accredited Electro Technical Calibration Lab (CC-2554) offering both AT LAB/SITE-SOURCE and AT LAB/SITE-MEASURE calibration for electrical measurement instruments as well as Indicators, Controllers, and Recorders via Simulation Method for Thermocouples and RTD (PT-100).',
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
      'AT LAB/SITE — SOURCE & MEASURE calibration',
      'DC Voltage (1 mV to 1000 V) & DC Current (10 µA to 10 A)',
      'AC Voltage (10 mV to 1000 V Source / 10 mV to 750 V Measure)',
      'AC Current (100 µA to 10 A Source / 1 mA to 10 A Measure)',
      'Resistance (1 Ω to 24 MΩ Source / 1 Ω to 100 MΩ Measure) & Frequency (10 Hz to 10 kHz)',
      'Simulation Method for Indicators, Controllers & Recorders — Thermocouples (J, K, N, T, R, S: -200°C to 1700°C) & RTD PT-100 (-200°C to 600°C)'
    ]),
    processSteps: JSON.stringify([
      'Instrument Receiving & Inspection',
      'AT LAB / AT SITE Setup',
      'Source & Measure Verification',
      'Simulation Method Calibration (where applicable)',
      'NABL Traceable Calibration Reporting (CC-2554)'
    ]),
    equipment: JSON.stringify([
      'DC / AC Voltage & Current Standards',
      'Resistance & Frequency Standards',
      'Thermocouple & RTD (PT-100) Simulators',
      'Digital Multimeters, Clamp Meters & Panel Indicators'
    ]),
    industriesServed: JSON.stringify(['Industrial Manufacturing', 'Engineering', 'Process Industries', 'Electrical & Instrumentation']),
    faq: JSON.stringify([
      { question: 'Is Electro Technical Calibration available both at your lab and at site?', a: 'Yes, both AT LAB/SITE-SOURCE and AT LAB/SITE-MEASURE calibration are provided under NABL Accreditation CC-2554.' },
      { question: 'Which thermocouple types are supported under Simulation Method?', a: 'Thermocouple types J, K, N, T, R, and S (-200°C to 1700°C) and RTD PT-100 (-200°C to 600°C) for Indicators, Controllers, and Recorders.' }
    ]),
  },
  {
    id: 'svc-02',
    title: 'Mechanical Calibration',
    slug: 'mechanical-calibration',
    labDivision: 'Mechanical Lab',
    accreditation: 'NABL Accredited Calibration Lab (CC-2554)',
    labImage: '/images/catalogue/mechanical-lab.jpg',
    instrumentImage: '/images/catalogue/pressure-gauges.jpg',
    description: 'NABL accredited Mechanical Calibration (CC-2554) offered AT LAB/SITE covering Hydraulic Pressure (0 to 700 BAR) and Pneumatic Pressure (-0.85 to 10 BAR).',
    content: 'ORGI INSTRUMENTS & SENSORS operates an NABL Accredited Mechanical Calibration Lab (CC-2554) providing AT LAB/SITE Hydraulic Pressure (0 to 700 BAR) and Pneumatic Pressure (-0.85 to 10 BAR) calibration for Dial Pressure Gauges, Digital Pressure Gauges, Pressure Indicators, Pressure Transducers, and Pressure Transmitters.',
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
      'Hydraulic Pressure calibration: 0 to 700 BAR (AT LAB/SITE)',
      'Pneumatic Pressure calibration: -0.85 to 10 BAR (AT LAB/SITE)',
      'Dial Pressure Gauges & Digital Pressure Gauges',
      'Pressure Indicators',
      'Pressure Transducers & Pressure Transmitters'
    ]),
    processSteps: JSON.stringify([
      'Gauge / Transmitter Receiving & Inspection',
      'AT LAB / AT SITE Hydraulic or Pneumatic Setup',
      'Multi-Point Pressure Verification',
      'NABL Traceable Calibration Reporting (CC-2554)'
    ]),
    equipment: JSON.stringify([
      'Hydraulic Pressure Calibrators (0 to 700 BAR)',
      'Pneumatic Pressure Calibrators (-0.85 to 10 BAR)',
      'Digital Reference Pressure Gauges',
      'Pressure Indicators & Transmitter Loops'
    ]),
    industriesServed: JSON.stringify(['Process Industries', 'Industrial Manufacturing', 'Engineering', 'Electrical & Instrumentation']),
    faq: JSON.stringify([
      { question: 'What pressure ranges are covered in Mechanical Calibration?', a: 'Hydraulic Pressure from 0 to 700 BAR and Pneumatic Pressure from -0.85 to 10 BAR, both AT LAB/SITE.' },
      { question: 'Which pressure instruments do you calibrate?', a: 'Dial Pressure Gauges, Digital Pressure Gauges, Pressure Indicators, Pressure Transducers, and Pressure Transmitters.' }
    ]),
  },
  {
    id: 'svc-03',
    title: 'Thermal Calibration',
    slug: 'thermal-calibration',
    labDivision: 'Thermal Lab',
    accreditation: 'NABL Accredited Calibration Lab (CC-2554)',
    labImage: '/images/catalogue/thermal-lab.jpg',
    instrumentImage: '/images/catalogue/thermal-sensors.jpg',
    description: 'NABL accredited Thermal Calibration (CC-2554) offered AT LAB/SITE from -15°C to 1200°C for RTDs, Thermocouples, Thermistors, Gauges, Indicators & Controllers, and 0°C to 1000°C for Temperature Baths, Ovens, and Climatic Chambers.',
    content: 'ORGI INSTRUMENTS & SENSORS operates an NABL Accredited Thermal Calibration Lab (CC-2554) offering AT LAB/SITE Temperature calibration (-15°C to 1200°C) for RTD Sensors, Thermocouples, Thermistors, Temperature Gauges, Indicators, and Controllers, as well as Temperature Baths, Ovens, and Climatic Chambers (0°C to 1000°C).',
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
      'Temperature Calibration (-15°C to 1200°C) AT LAB/SITE',
      'RTD Sensors, Thermocouples & Thermistors',
      'Calibration with or without Indicator / Controller and Temperature Gauges',
      'Temperature Baths, Ovens & Climatic Chambers (0°C to 1000°C)'
    ]),
    processSteps: JSON.stringify([
      'Sensor, Controller or Chamber Receiving & Inspection',
      'AT LAB / AT SITE Thermal Setup',
      'Multi-Point Temperature Stabilization & Verification',
      'NABL Traceable Calibration Reporting (CC-2554)'
    ]),
    equipment: JSON.stringify([
      'Dry-Block & Bath Temperature Standards (-15°C to 1200°C)',
      'Reference RTDs & Thermocouples',
      'Thermal Mapping & Chamber Verification Probes (0°C to 1000°C)'
    ]),
    industriesServed: JSON.stringify(['Industrial Manufacturing', 'Process Industries', 'Engineering', 'Electrical & Instrumentation']),
    faq: JSON.stringify([
      { question: 'What is the temperature calibration range?', a: '-15°C to 1200°C for Temperature Sensors (RTD, Thermocouples, Thermistors) with or without Indicator/Controller and Temperature Gauges, and 0°C to 1000°C for Temperature Baths, Ovens, and Climatic Chambers.' }
    ]),
  }
];

const SLUG_ALIASES = {
  'electrical-measurement-calibration': 'electro-technical-calibration',
  'pressure-instrument-calibration': 'mechanical-calibration',
  'temperature-calibration': 'thermal-calibration',
};

export function getAllServices() {
  return CORE_SERVICES;
}

export function getServiceBySlug(slug) {
  const canonical = SLUG_ALIASES[slug] || slug;
  return CORE_SERVICES.find((s) => s.slug === canonical) || null;
}
