/**
 * Authoritative ORGI Instruments & Sensors Product & Instrumentation Dataset
 * Represents core instrumentation categories without fabricating unverified
 * manufacturer claims or specifications.
 */

export const EQUIPMENT_CATEGORIES = [
  { id: 'all', label: 'All Products' },
  { id: 'temperature-control', label: 'Temperature Controllers' },
  { id: 'temperature-sensors', label: 'Temperature Sensors' },
  { id: 'pressure-instruments', label: 'Pressure Instruments' },
  { id: 'electrical-measurement', label: 'Electrical Measurement' },
];

export const EQUIPMENT_ITEMS = [
  {
    slug: 'temperature-controllers',
    title: 'Temperature Controllers',
    category: 'temperature-control',
    categoryLabel: 'Temperature Controllers',
    capacityRange: 'PID & On/Off Control',
    supportedBrands: 'Standard Industrial Panel Formats',
    shortDescription: 'Industrial temperature controllers designed for accurate thermal regulation in process heating, ovens, and manufacturing equipment.',
    overview: 'ORGI Instruments & Sensors supplies and supports industrial temperature controllers for panel mounting and process automation. Available in PID and On/Off configurations to suit diverse thermal control applications.',
    applications: [
      'Industrial ovens, furnaces, and kilns',
      'Plastic processing and packaging machinery',
      'Process heating and chiller control',
      'Laboratory and testing chambers',
    ],
    technicalHighlights: [
      { label: 'Control Modes', value: 'PID / On-Off (Application Dependent)' },
      { label: 'Sensor Inputs', value: 'RTD (Pt100) & Thermocouple (J, K)' },
      { label: 'Output Options', value: 'Relay / SSR / Analog (Model Dependent)' },
      { label: 'Mounting', value: 'Standard DIN Panel Cutouts' },
    ],
    relatedServiceSlugs: ['temperature-calibration', 'instrument-testing-inspection', 'technical-support'],
    relatedIndustrySlugs: ['industrial-manufacturing', 'process-industries', 'engineering'],
    image: '/images/temp-sensors.jpg',
  },
  {
    slug: 'digital-temperature-controllers',
    title: 'Digital Temperature Controllers',
    category: 'temperature-control',
    categoryLabel: 'Temperature Controllers',
    capacityRange: 'Digital Dual-Display',
    supportedBrands: 'Universal Sensor Input Models',
    shortDescription: 'Microprocessor-based digital temperature controllers with clear process value and setpoint displays for precise industrial monitoring.',
    overview: 'Digital temperature controllers provide clear visibility of process and setpoint temperatures with configurable alarm and control outputs for industrial panels.',
    applications: [
      'Control panels and automation cabinets',
      'HVAC and environmental test chambers',
      'Food, pharma, and chemical process lines',
    ],
    technicalHighlights: [
      { label: 'Display', value: 'LED / LCD Digital Readout' },
      { label: 'Input Compatibility', value: 'Universal Thermocouple / RTD' },
      { label: 'Alarm Functions', value: 'Configurable High / Low Alarms' },
    ],
    relatedServiceSlugs: ['temperature-calibration', 'instrument-testing-inspection'],
    relatedIndustrySlugs: ['industrial-manufacturing', 'process-industries'],
    image: '/images/temp-sensors.jpg',
  },
  {
    slug: 'temperature-sensors',
    title: 'Temperature Sensors (RTD & Thermocouples)',
    category: 'temperature-sensors',
    categoryLabel: 'Temperature Sensors',
    capacityRange: 'RTD Pt100 / Type J, K, T',
    supportedBrands: 'Custom Probe Lengths & Fittings',
    shortDescription: 'Industrial RTDs and thermocouples engineered for reliable temperature sensing across liquids, gases, and solid surfaces.',
    overview: 'ORGI Instruments & Sensors provides industrial temperature sensors including Pt100 RTDs and thermocouples in various sheath materials, probe lengths, and process connections.',
    applications: [
      'Pipeline and vessel temperature monitoring',
      'Bearing, motor, and machinery thermal protection',
      'Furnace, boiler, and exhaust gas sensing',
    ],
    technicalHighlights: [
      { label: 'Sensor Types', value: 'RTD (Pt100) & Thermocouple (J, K, etc.)' },
      { label: 'Configurations', value: 'Simplex / Duplex' },
      { label: 'Terminations', value: 'Head Mount, Cable, or Connector' },
    ],
    relatedServiceSlugs: ['temperature-calibration', 'technical-support'],
    relatedIndustrySlugs: ['process-industries', 'industrial-manufacturing', 'engineering'],
    image: '/images/temp-sensors.jpg',
  },
  {
    slug: 'pressure-transmitters',
    title: 'Pressure Transmitters',
    category: 'pressure-instruments',
    categoryLabel: 'Pressure Instruments',
    capacityRange: 'Gauge, Absolute & Differential',
    supportedBrands: '4–20 mA / Voltage Output',
    shortDescription: 'Industrial pressure transmitters for continuous pressure monitoring and process control signal transmission.',
    overview: 'Pressure transmitters convert process pressure into standardized electrical signals (such as 4–20 mA) for PLCs, DCS, and digital indicators.',
    applications: [
      'Hydraulic and pneumatic pressure monitoring',
      'Process pipelines, tanks, and pumps',
      'Compressed air and utility systems',
    ],
    technicalHighlights: [
      { label: 'Output Signal', value: '4–20 mA / Voltage (Model Dependent)' },
      { label: 'Measurement Types', value: 'Gauge, Absolute, Differential' },
      { label: 'Calibration Support', value: 'Full Zero & Span Verification' },
    ],
    relatedServiceSlugs: ['pressure-instrument-calibration', 'instrument-testing-inspection'],
    relatedIndustrySlugs: ['process-industries', 'industrial-manufacturing', 'electrical-instrumentation'],
    image: '/images/pressure-electrical.jpg',
  },
  {
    slug: 'pressure-gauges',
    title: 'Pressure Gauges',
    category: 'pressure-instruments',
    categoryLabel: 'Pressure Instruments',
    capacityRange: 'Analog & Digital Dial Gauges',
    supportedBrands: 'Dry & Glycerin-Filled Options',
    shortDescription: 'Industrial analog and digital pressure gauges for local pressure indication on pipelines, compressors, and hydraulic systems.',
    overview: 'ORGI Instruments & Sensors supplies and calibrates industrial pressure gauges, including dry and glycerin-filled dial gauges as well as digital reference gauges.',
    applications: [
      'Local process pressure indication',
      'Pumps, compressors, and manifolds',
      'Hydraulic power packs and test benches',
    ],
    technicalHighlights: [
      { label: 'Types', value: 'Bourdon Tube, Diaphragm, Digital' },
      { label: 'Filling', value: 'Dry or Glycerin-Filled' },
      { label: 'Mounting', value: 'Bottom / Back Entry' },
    ],
    relatedServiceSlugs: ['pressure-instrument-calibration', 'amc'],
    relatedIndustrySlugs: ['process-industries', 'industrial-manufacturing', 'engineering'],
    image: '/images/temp-sensors.jpg',
  },
  {
    slug: 'electrical-measurement-instruments',
    title: 'Electrical Measurement Instruments',
    category: 'electrical-measurement',
    categoryLabel: 'Electrical Measurement',
    capacityRange: 'Multimeters, Clamp Meters & Testers',
    supportedBrands: 'Benchtop & Handheld Instruments',
    shortDescription: 'Digital multimeters, clamp meters, insulation testers, and panel meters for electrical testing, maintenance, and diagnostics.',
    overview: 'ORGI Instruments & Sensors supports industrial electrical teams with reliable measurement instruments and periodic calibration services to maintain testing accuracy.',
    applications: [
      'Electrical panel commissioning and maintenance',
      'Motor and transformer insulation testing',
      'Current, voltage, and continuity diagnostics',
    ],
    technicalHighlights: [
      { label: 'Categories', value: 'Multimeters, Clamp Meters, Insulation Testers' },
      { label: 'Parameters', value: 'AC/DC Voltage, Current, Resistance, Insulation' },
      { label: 'Calibration', value: 'Supported at ORGI Chennai Lab' },
    ],
    relatedServiceSlugs: ['electrical-measurement-calibration', 'instrument-testing-inspection'],
    relatedIndustrySlugs: ['electrical-instrumentation', 'industrial-manufacturing', 'engineering'],
    image: '/images/pressure-electrical.jpg',
  },
];

export function getAllEquipment() {
  return EQUIPMENT_ITEMS;
}

export function getEquipmentBySlug(slug) {
  if (!slug) return null;
  return EQUIPMENT_ITEMS.find((item) => item.slug === slug) || null;
}

export function getEquipmentByCategory(categoryId) {
  if (!categoryId || categoryId === 'all') return EQUIPMENT_ITEMS;
  return EQUIPMENT_ITEMS.filter((item) => item.category === categoryId);
}

export function getEquipmentByServiceSlug(serviceSlug) {
  if (!serviceSlug) return [];
  return EQUIPMENT_ITEMS.filter((item) => item.relatedServiceSlugs?.includes(serviceSlug));
}

export function getEquipmentByIndustrySlug(industrySlug) {
  if (!industrySlug) return [];
  return EQUIPMENT_ITEMS.filter((item) => item.relatedIndustrySlugs?.includes(industrySlug));
}
