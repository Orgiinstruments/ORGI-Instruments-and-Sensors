/**
 * Authoritative ORGI Instruments & Sensors Product & Instrumentation Dataset
 * Represents core instrumentation categories without fabricating unverified
 * manufacturer claims or specifications.
 */

export const EQUIPMENT_CATEGORIES = [
  { id: 'all', label: 'All Products' },
  { id: 'temperature-control', label: 'Temperature Controllers' },
  { id: 'temperature-sensors', label: 'Temperature Sensors & Thermocouples' },
  { id: 'pressure-instruments', label: 'Pressure Instruments' },
  { id: 'electrical-measurement', label: 'Electrical Measurement' },
  { id: 'industrial-heating', label: 'Industrial Heating Products' },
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
    title: 'Temperature Sensors & Thermocouples',
    category: 'temperature-sensors',
    categoryLabel: 'Temperature Sensors & Thermocouples',
    capacityRange: 'Types J, K, R, N, S & RTD (Pt-100)',
    supportedBrands: 'Custom Calibrations & Wire Diameters',
    shortDescription: 'A thermocouple is a sensor used for measuring temperature, consisting of two dissimilar metals joined together at one end to produce a small unique voltage interpreted by a thermocouple thermometer.',
    overview: 'A thermocouple is a sensor used for measuring temperature. It consists of two dissimilar metals joined together at one end, which produce a small unique voltage at a given temperature. This voltage is measured and interpreted by a thermocouple thermometer. Thermocouples are available in different combinations of metals or calibrations — including Type J, Type K, Type R, Type N, and Type S — each providing a different temperature range and operating environment, with the maximum temperature varying according to the wire diameter used in the thermocouple. ORGI also supplies and calibrates RTD (Pt-100) sensors and thermistors.',
    applications: [
      'Pipeline and vessel temperature monitoring',
      'Bearing, motor, and machinery thermal protection',
      'Furnace, boiler, and exhaust gas sensing',
      'Temperature indicators, controllers, and recorders',
    ],
    technicalHighlights: [
      { label: 'Thermocouple Types', value: 'Type J, Type K, Type R, Type N, and Type S' },
      { label: 'RTD & Other Sensors', value: 'RTD (Pt-100) & Thermistors' },
      { label: 'Operating Range Note', value: 'Each calibration offers a distinct temperature range & environment; max temperature varies with wire diameter' },
      { label: 'Thermal Calibration Range', value: '-15°C to 1200°C (Lab/Site) | Simulation: -200°C to 1700°C' },
    ],
    relatedServiceSlugs: ['temperature-calibration', 'electrical-measurement-calibration', 'technical-support'],
    relatedIndustrySlugs: ['process-industries', 'industrial-manufacturing', 'engineering'],
    image: '/images/catalogue/thermocouples-1.jpg',
    galleryImages: ['/images/catalogue/thermocouples-1.jpg', '/images/catalogue/thermocouples-2.jpg', '/images/catalogue/thermal-sensors.jpg'],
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
    image: '/images/catalogue/pressure-gauges.jpg',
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
      { label: 'Calibration', value: 'NABL Accredited Electro Technical Lab (CC-2554)' },
    ],
    relatedServiceSlugs: ['electrical-measurement-calibration', 'instrument-testing-inspection'],
    relatedIndustrySlugs: ['electrical-instrumentation', 'industrial-manufacturing', 'engineering'],
    image: '/images/catalogue/electro-instruments.jpg',
  },
  {
    slug: 'cartridge-heaters',
    title: 'Cartridge Heaters',
    category: 'industrial-heating',
    categoryLabel: 'Industrial Heating Products',
    capacityRange: 'Compact Cylindrical Immersion & Die Heating',
    supportedBrands: 'Custom Voltage, Wattage & Sheath Temp',
    shortDescription: 'Used mainly in immersion applications; their compact cylindrical shape also makes them suitable for a variety of other industrial heating applications.',
    overview: 'Cartridge heaters are used mainly in immersion applications; however, due to their compact cylindrical shape, they can also be used in a variety of other applications. Important parameters to consider when specifying cartridge heaters are maximum operating or sheath temperature, required AC voltage, wattage, and watt density. Maximum operating temperature is the maximum temperature that the sheath covering the cartridge heater may reach.',
    applications: [
      'Liquid and process immersion heating',
      'Dies, platens, and mould blocks',
      'Packaging, sealing, and compact industrial machinery',
    ],
    technicalHighlights: [
      { label: 'Key Specification 1', value: 'Maximum operating or sheath temperature' },
      { label: 'Key Specification 2', value: 'Required AC voltage' },
      { label: 'Key Specification 3', value: 'Wattage and watt density' },
      { label: 'Form Factor', value: 'Compact cylindrical sheath construction' },
    ],
    relatedServiceSlugs: ['temperature-calibration', 'technical-support'],
    relatedIndustrySlugs: ['industrial-manufacturing', 'process-industries', 'engineering'],
    image: '/images/catalogue/cartridge-heaters.jpg',
  },
  {
    slug: 'alkaline-heaters',
    title: 'Alkaline Heaters',
    category: 'industrial-heating',
    categoryLabel: 'Industrial Heating Products',
    capacityRange: 'Chrome Nickel Steel Tubular Heaters',
    supportedBrands: 'Brazed C.I. Junction Box • Easy Tank Mounting',
    shortDescription: 'Tubular heaters manufactured using special-grade Chrome Nickel Steel tubes to withstand corrosion in alkaline solutions and chemicals.',
    overview: 'Tubular heaters manufactured using special-grade Chrome Nickel Steel tubes to withstand corrosion. Brazed to a C.I. junction box that can rest on the tank wall, making them extremely easy to remove and clean.',
    applications: [
      'Most alkaline cleaning solutions',
      'Detergents and degreasing tanks',
      'Chemicals normally corrosive to mild steel',
    ],
    technicalHighlights: [
      { label: 'Tube Material', value: 'Special-grade Chrome Nickel Steel (corrosion-resistant)' },
      { label: 'Termination', value: 'Brazed to a C.I. junction box' },
      { label: 'Mounting & Service', value: 'Rests on tank wall; easy to remove and clean' },
    ],
    relatedServiceSlugs: ['temperature-calibration', 'technical-support'],
    relatedIndustrySlugs: ['process-industries', 'industrial-manufacturing', 'engineering'],
    image: '/images/catalogue/alkaline-heaters.jpg',
  },
  {
    slug: 'strip-heaters',
    title: 'Strip Heaters',
    category: 'industrial-heating',
    categoryLabel: 'Industrial Heating Products',
    capacityRange: 'Clamp-On & Convection Air Heating',
    supportedBrands: 'Application-Matched Watt Density & Sheath',
    shortDescription: 'Typically used in clamp-on installations and convection-style air heating for freeze protection, tanks, air ovens, dies, and moulds.',
    overview: 'Strip heaters are typically used in clamp-on installations and convection-style air heating. They are commonly bolted or clamped to a surface for freeze protection, moisture protection, tank and kettle heating, air heating, air ovens, load banks, and applications involving dies, moulds, plastic forming, and sealing. Selecting suitable watt density and sheath material that can withstand the operating environment is essential.',
    applications: [
      'Freeze protection and moisture protection',
      'Tank and kettle heating',
      'Air heating, air ovens, and load banks',
      'Dies and moulds, plastic forming, and sealing',
    ],
    technicalHighlights: [
      { label: 'Installation', value: 'Bolted or clamped surface mounting & convection air heating' },
      { label: 'Selection Criteria', value: 'Suitable watt density and environment-resistant sheath material' },
    ],
    relatedServiceSlugs: ['temperature-calibration', 'technical-support'],
    relatedIndustrySlugs: ['industrial-manufacturing', 'process-industries', 'engineering'],
    image: '/images/catalogue/strip-heaters.jpg',
  },
  {
    slug: 'water-oil-immersion-heaters',
    title: 'Water / Oil Immersion Heaters',
    category: 'industrial-heating',
    categoryLabel: 'Industrial Heating Products',
    capacityRange: 'Sheath Steel Tube & Precision Flanges',
    supportedBrands: 'Includes Thermostat Pocket & Cap',
    shortDescription: 'Oil and water immersion heating elements constructed using sheath steel tubes, thermostat pockets, precision-engineered flanges, and caps.',
    overview: 'The range of oil immersion heating elements offered by ORGI is used for pure oil requirements. They are constructed using sheath steel tubes, thermostat pockets, precision-engineered flanges, caps, and other components to meet the requirements of fuel oil heating, oil-jacketed vessels, and related immersion heating applications.',
    applications: [
      'Fuel oil heating',
      'Oil-jacketed vessels',
      'Pure oil and industrial tank immersion heating',
    ],
    technicalHighlights: [
      { label: 'Construction', value: 'Sheath steel tubes, thermostat pocket, precision-engineered flanges, and cap' },
      { label: 'Media Compatibility', value: 'Pure oil, fuel oil, and water immersion systems' },
    ],
    relatedServiceSlugs: ['temperature-calibration', 'technical-support'],
    relatedIndustrySlugs: ['process-industries', 'industrial-manufacturing', 'engineering'],
    image: '/images/catalogue/water-oil-immersion-heaters.jpg',
  },
  {
    slug: 'air-heaters',
    title: 'Air Heaters',
    category: 'industrial-heating',
    categoryLabel: 'Industrial Heating Products',
    capacityRange: 'Forced Convection, Radiant & Resistive',
    supportedBrands: 'Finned & Multi-Fuel Options Available',
    shortDescription: 'Used to heat air via forced convection (fans/blowers), radiant heat coils, or resistive heating elements surrounded by sheaths, including finned air heaters.',
    overview: 'Air heaters are used to heat air with forced convection, radiant heat, or resistive heating elements. Forced convection moves air past a heat source with a fan or blower. Radiant heaters radiate heat from coils containing a heated, circulated media such as oil, hot water, waste oil, or steam. Resistance air heaters consist of sheaths that surround a resistive heating element, limited only by available space, maximum sheath temperature, and watt density. Air heaters use a variety of power sources including electricity, fuel oil, diesel, gasoline, kerosene, natural gas, propane, solar heating, and wood-burning heating devices. Finned air heaters provide improved heat dissipation.',
    applications: [
      'Forced convection duct and process air heating',
      'Radiant heating with circulated oil, hot water, waste oil, or steam',
      'Industrial drying, curing, and space heating',
    ],
    technicalHighlights: [
      { label: 'Heating Methods', value: 'Forced convection (fan/blower), Radiant heat coils, Resistive heating elements' },
      { label: 'Power Sources', value: 'Electricity, fuel oil, diesel, gasoline, kerosene, natural gas, propane, solar, wood-burning' },
      { label: 'Heat Dissipation', value: 'Finned air heaters available for improved heat dissipation' },
    ],
    relatedServiceSlugs: ['temperature-calibration', 'technical-support'],
    relatedIndustrySlugs: ['industrial-manufacturing', 'process-industries', 'engineering'],
    image: '/images/catalogue/air-heaters.jpg',
  },
  {
    slug: 'porcelain-heaters',
    title: 'Porcelain Heaters',
    category: 'industrial-heating',
    categoryLabel: 'Industrial Heating Products',
    capacityRange: 'High-Wattage • High-Temp Porcelain Insulators',
    supportedBrands: 'Metallic Steel, Stainless Steel, Titanium or Clamp Plate',
    shortDescription: 'Made from high-temperature-bearing porcelain insulators for high-wattage applications, with customizable sheathing and clamp or plate configurations.',
    overview: 'ORGI provides a vast range of porcelain heaters made from high-temperature-bearing porcelain insulators for high-wattage applications. Fabricated using superior quality sheathing material such as metallic steel, stainless steel, titanium, or clamp/plate configurations, these heaters can also be customized according to specific client requirements.',
    applications: [
      'High-wattage industrial heating processes',
      'Tank, vat, and furnace heating with custom sheathing',
      'Corrosive or specialized chemical heating (stainless steel / titanium options)',
    ],
    technicalHighlights: [
      { label: 'Core Insulation', value: 'High-temperature-bearing porcelain insulators' },
      { label: 'Sheathing Options', value: 'Metallic steel, stainless steel, titanium' },
      { label: 'Configurations', value: 'Clamp or plate configurations; customizable to client requirements' },
    ],
    relatedServiceSlugs: ['temperature-calibration', 'technical-support'],
    relatedIndustrySlugs: ['industrial-manufacturing', 'process-industries', 'engineering'],
    image: '/images/catalogue/porcelain-heaters.jpg',
  },
  {
    slug: 'finned-strip-heaters',
    title: 'Finned Strip Heaters',
    category: 'industrial-heating',
    categoryLabel: 'Industrial Heating Products',
    capacityRange: 'Aluminium & Stainless Steel Fins',
    supportedBrands: 'Still or Moving Air Heating',
    shortDescription: 'Designed for air heating, air ovens, load banks, and still or moving air, with aluminium or stainless steel fins for maximum heat transfer.',
    overview: 'Finned strip heaters are ideal for air heating, air ovens, load banks, and still or moving air applications. Aluminium fins offer maximum radiating surface area for maximum heat transfer to your application, while stainless steel fins are available for corrosive environments.',
    applications: [
      'Air heating and forced-air ducts',
      'Air ovens and drying chambers',
      'Load banks',
      'Still or moving air applications',
    ],
    technicalHighlights: [
      { label: 'Aluminium Fins', value: 'Maximum radiating surface area and heat transfer' },
      { label: 'Stainless Steel Fins', value: 'Available for corrosive environments' },
    ],
    relatedServiceSlugs: ['temperature-calibration', 'technical-support'],
    relatedIndustrySlugs: ['industrial-manufacturing', 'process-industries', 'engineering'],
    image: '/images/catalogue/finned-strip-heaters.jpg',
  },
  {
    slug: 'band-heaters',
    title: 'Band Heaters',
    category: 'industrial-heating',
    categoryLabel: 'Industrial Heating Products',
    capacityRange: 'Up to 250°C • Max 3.6 watts/cm²',
    supportedBrands: 'Rust-Resistant Sheath • Nickel Chrome Ribbon',
    shortDescription: 'Rust-resistant sheath and top-quality Nickel Chrome ribbon band heaters up to 250°C for plastic processing, moulding, extruders, medical, and lab equipment.',
    overview: 'ORGI Band Heaters feature a rust-resistant sheath, top-quality Nickel Chrome ribbon, maximum 3.6 watts/cm² watt density, and maximum operating temperature up to 250°C. Available with an optional built-in insulation pad to reduce power consumption.',
    applications: [
      'Plastic processing machinery',
      'Injection moulding and blow moulding',
      'Extruders',
      'Medical applications and laboratory equipment',
    ],
    technicalHighlights: [
      { label: 'Sheath & Element', value: 'Rust-resistant sheath with top-quality Nickel Chrome ribbon' },
      { label: 'Max Watt Density', value: '3.6 watts/cm²' },
      { label: 'Max Operating Temp', value: 'Up to 250°C' },
      { label: 'Energy Option', value: 'Optional built-in insulation pad to reduce power consumption' },
    ],
    relatedServiceSlugs: ['temperature-calibration', 'technical-support'],
    relatedIndustrySlugs: ['industrial-manufacturing', 'process-industries', 'engineering'],
    image: '/images/catalogue/band-heaters.jpg',
  },
  {
    slug: 'nozzle-band-heaters',
    title: 'Nozzle Band Heaters',
    category: 'industrial-heating',
    categoryLabel: 'Industrial Heating Products',
    capacityRange: 'Mica, Plastic-Proof & Leaf-Proof Varieties',
    supportedBrands: 'Built to Customer Requirements',
    shortDescription: 'Available as Mica Nozzle Band Heaters, Plastic-Proof Nozzle Band Heaters, and Leaf-Proof Nozzle Band Heaters, custom-built to technical requirements.',
    overview: 'ORGI Nozzle Band Heaters are available in Mica Nozzle Band Heaters, Plastic-Proof Nozzle Band Heaters, and Leaf-Proof Nozzle Band Heaters. We build every technically possible heater configuration according to customer requirements.',
    applications: [
      'Injection moulding machine nozzles',
      'Plastic extrusion and hot-runner nozzles',
      'Custom cylindrical nozzle heating requirements',
    ],
    technicalHighlights: [
      { label: 'Varieties', value: 'Mica Nozzle Band Heaters, Plastic-Proof Nozzle Band Heaters, Leaf-Proof Nozzle Band Heaters' },
      { label: 'Customization', value: 'Every technically possible heater configuration built per customer requirement' },
    ],
    relatedServiceSlugs: ['temperature-calibration', 'technical-support'],
    relatedIndustrySlugs: ['industrial-manufacturing', 'engineering'],
    image: '/images/catalogue/nozzle-band-heaters.jpg',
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
