/**
 * Authoritative ORGI INSTRUMENTS & SENSORS Product Catalogue
 * Contains exclusively the ten product categories from Pages 3 & 4 of ORGI CATALOGUE.pdf.
 */

export const EQUIPMENT_CATEGORIES = [
  { id: 'all', label: 'All Products (10)' },
  { id: 'thermocouples', label: 'Thermocouples' },
  { id: 'industrial-heating', label: 'Industrial Heating Products' },
];

export const EQUIPMENT_ITEMS = [
  {
    slug: 'thermocouples',
    title: 'Thermocouples',
    category: 'thermocouples',
    categoryLabel: 'Thermocouples',
    capacityRange: 'Types J, K, R, N & S',
    supportedBrands: 'Wire-Diameter Dependent Max Temperature',
    shortDescription: 'A thermocouple is a sensor for measuring temperature, consisting of two dissimilar metals joined together at one end to produce a small unique voltage interpreted by a thermocouple thermometer.',
    overview: 'A thermocouple is a sensor used for measuring temperature. It consists of two dissimilar metals joined together at one end, which produce a small unique voltage at a given temperature. This voltage is measured and interpreted by a thermocouple thermometer. Thermocouples are available in different combinations of metals or calibrations, including Type J, Type K, Type R, Type N, and Type S. Each calibration has a different temperature range and operating environment, although the maximum temperature varies with the diameter of the wire used in the thermocouple.',
    applications: [
      'Industrial temperature sensing with thermocouple thermometers',
      'Indicators, controllers, and recorders across varied environments',
      'Thermal processes requiring Type J, K, R, N, or S calibrations',
    ],
    technicalHighlights: [
      { label: 'Thermocouple Types', value: 'Type J, Type K, Type R, Type N, and Type S' },
      { label: 'Operating Principle', value: 'Two dissimilar metals joined at one end producing temperature-dependent voltage' },
      { label: 'Temperature & Environment', value: 'Different metal combinations/calibrations provide distinct ranges; max temperature varies with wire diameter' },
    ],
    relatedServiceSlugs: ['thermal-calibration', 'electro-technical-calibration'],
    relatedIndustrySlugs: ['industrial-manufacturing', 'process-industries', 'engineering'],
    image: '/images/catalogue/thermocouples-1.jpg',
    galleryImages: [
      '/images/catalogue/thermocouples-1.jpg',
      '/images/catalogue/thermocouples-2.jpg',
      '/images/catalogue/thermal-sensors.jpg',
    ],
  },
  {
    slug: 'cartridge-heaters',
    title: 'Cartridge Heaters',
    category: 'industrial-heating',
    categoryLabel: 'Industrial Heating Products',
    capacityRange: 'Compact Cylindrical Shape',
    supportedBrands: 'Immersion & Multi-Purpose Heating',
    shortDescription: 'Cartridge heaters are used mainly in immersion applications; due to their compact cylindrical shape, they can also be used in a variety of other applications.',
    overview: 'Cartridge heaters are used mainly in immersion applications; however, due to their compact cylindrical shape, they can also be used in a variety of other applications. Important parameters to consider when specifying cartridge heaters are maximum operating or sheath temperature, required AC voltage, wattage, and watt density. Maximum operating temperature is the maximum temperature that the sheath covering the cartridge heater may reach.',
    applications: [
      'Immersion heating applications',
      'Compact industrial assemblies requiring cylindrical heaters',
    ],
    technicalHighlights: [
      { label: 'Important Parameter 1', value: 'Maximum operating or sheath temperature' },
      { label: 'Important Parameter 2', value: 'Required AC voltage' },
      { label: 'Important Parameter 3', value: 'Wattage and watt density' },
      { label: 'Sheath Temperature Note', value: 'Maximum temperature that the sheath covering the cartridge heater may reach' },
    ],
    relatedServiceSlugs: ['thermal-calibration'],
    relatedIndustrySlugs: ['industrial-manufacturing', 'process-industries', 'engineering'],
    image: '/images/catalogue/cartridge-heaters.jpg',
  },
  {
    slug: 'alkaline-heaters',
    title: 'Alkaline Heaters',
    category: 'industrial-heating',
    categoryLabel: 'Industrial Heating Products',
    capacityRange: 'Chrome Nickel Steel Tubes',
    supportedBrands: 'Brazed to C.I. Junction Box',
    shortDescription: 'Tubular heaters manufactured using special-grade Chrome Nickel Steel tubes to withstand corrosion, brazed to a C.I. junction box that rests on the tank wall.',
    overview: 'Tubular heaters manufactured using special-grade Chrome Nickel Steel tubes to withstand corrosion. Brazed to a C.I. junction box that can rest on the wall of the tank, making them extremely easy to remove and clean.',
    applications: [
      'Most alkaline cleaning solutions',
      'Detergents',
      'Chemicals normally corrosive to mild steel',
    ],
    technicalHighlights: [
      { label: 'Tube Construction', value: 'Special-grade Chrome Nickel Steel tubes to withstand corrosion' },
      { label: 'Junction Box', value: 'Brazed to a C.I. junction box' },
      { label: 'Maintenance', value: 'Rests on the tank wall; easy to remove and clean' },
    ],
    relatedServiceSlugs: ['thermal-calibration'],
    relatedIndustrySlugs: ['process-industries', 'industrial-manufacturing', 'engineering'],
    image: '/images/catalogue/alkaline-heaters.jpg',
  },
  {
    slug: 'strip-heaters',
    title: 'Strip Heaters',
    category: 'industrial-heating',
    categoryLabel: 'Industrial Heating Products',
    capacityRange: 'Clamp-On & Convection Air Heating',
    supportedBrands: 'Suitable Watt Density & Sheath Material',
    shortDescription: 'Typically used in clamp-on installations and convection-style air heating; commonly bolted or clamped to a surface for freeze, moisture, tank, air, and die heating.',
    overview: 'Strip heaters are typically used in clamp-on installations and convection-style air heating. They are commonly bolted or clamped to a surface for freeze protection and moisture protection, tank and kettle heating, air heating, air ovens, load banks, and other applications involving dies, moulds, plastic forming, and sealing. Suitable watt density for the application and sheath material that can withstand the environment are important when choosing a strip heater.',
    applications: [
      'Freeze protection and moisture protection',
      'Tank and kettle heating',
      'Air heating, air ovens, and load banks',
      'Dies and moulds, plastic forming, and sealing',
    ],
    technicalHighlights: [
      { label: 'Mounting & Mode', value: 'Clamp-on installations (bolted or clamped) and convection-style air heating' },
      { label: 'Selection Criteria', value: 'Suitable watt density and sheath material that withstands the environment' },
    ],
    relatedServiceSlugs: ['thermal-calibration'],
    relatedIndustrySlugs: ['industrial-manufacturing', 'process-industries', 'engineering'],
    image: '/images/catalogue/strip-heaters.jpg',
  },
  {
    slug: 'water-oil-immersion-heaters',
    title: 'Water/Oil Immersion Heaters',
    category: 'industrial-heating',
    categoryLabel: 'Industrial Heating Products',
    capacityRange: 'Sheath Steel Tubes & Precision Flanges',
    supportedBrands: 'Thermostat Pocket & Cap Included',
    shortDescription: 'Oil immersion heating elements used for pure oil requirements, constructed using sheath steel tubes, thermostat pockets, precision-engineered flanges, caps, and components.',
    overview: 'Oil immersion heating elements are used for pure oil requirements. They are constructed using sheath steel tubes, thermostat pockets, precision-engineered flanges, caps, and other components to meet the requirements of fuel oil heating, oil-jacketed vessels, and related immersion heating applications.',
    applications: [
      'Fuel oil heating',
      'Oil-jacketed vessels',
      'Pure oil and industrial tank heating requirements',
    ],
    technicalHighlights: [
      { label: 'Construction', value: 'Sheath steel tubes, thermostat pockets, precision-engineered flanges, caps, and other components' },
      { label: 'Application Focus', value: 'Pure oil requirements, fuel oil heating, oil-jacketed vessels' },
    ],
    relatedServiceSlugs: ['thermal-calibration'],
    relatedIndustrySlugs: ['process-industries', 'industrial-manufacturing', 'engineering'],
    image: '/images/catalogue/water-oil-immersion-heaters.jpg',
  },
  {
    slug: 'air-heaters',
    title: 'Air Heaters',
    category: 'industrial-heating',
    categoryLabel: 'Industrial Heating Products',
    capacityRange: 'Forced Convection, Radiant & Resistive',
    supportedBrands: 'Finned Air Heaters Available',
    shortDescription: 'Used to heat air with forced convection, radiant heat, or resistive heating elements across multiple power sources, including finned air heaters for improved heat dissipation.',
    overview: 'Air heaters are used to heat air with forced convection, radiant heat, or resistive heating elements. Forced convection moves air past a heat source with a fan or blower. Radiant heaters radiate heat from coils that contain a heated, circulated media such as oil, hot water, waste oil, or steam. Resistance air heaters consist of sheaths that surround a resistive heating element; the functional use of these tubular heaters is limited only by available space, maximum sheath temperature, and watt density. Air heaters use a variety of power sources, including electricity, fuel oil, diesel, gasoline, kerosene, natural gas, and propane. Solar heating and wood-burning heating devices are also available. Air heaters with fins provide improved heat dissipation.',
    applications: [
      'Forced convection air heating with fans or blowers',
      'Radiant heating coils using oil, hot water, waste oil, or steam',
      'Tubular resistance air heating limited only by space, max sheath temperature, and watt density',
    ],
    technicalHighlights: [
      { label: 'Heating Methods', value: 'Forced convection (fan/blower), Radiant heat (heated circulated media coils), Resistive heating elements (sheathed)' },
      { label: 'Power Sources', value: 'Electricity, fuel oil, diesel, gasoline, kerosene, natural gas, propane, solar heating, and wood-burning heating devices' },
      { label: 'Heat Dissipation', value: 'Finned air heaters available for improved heat dissipation' },
    ],
    relatedServiceSlugs: ['thermal-calibration'],
    relatedIndustrySlugs: ['industrial-manufacturing', 'process-industries', 'engineering'],
    image: '/images/catalogue/air-heaters.jpg',
  },
  {
    slug: 'porcelain-heaters',
    title: 'Porcelain Heaters',
    category: 'industrial-heating',
    categoryLabel: 'Industrial Heating Products',
    capacityRange: 'High-Temperature Porcelain Insulators',
    supportedBrands: 'Custom Metallic, SS & Titanium Sheaths',
    shortDescription: 'High-wattage heaters made from high-temperature-bearing porcelain insulators with metallic steel, stainless steel, titanium, or clamp/plate sheathing configurations.',
    overview: 'We provide a vast range of porcelain heaters made from high-temperature-bearing porcelain insulators. These porcelain heaters are used for high-wattage applications. Fabricated using superior quality sheathing material such as metallic steel, stainless steel, titanium, or clamp/plate configurations, these heaters can also be customized according to the specific requirements of clients.',
    applications: [
      'High-wattage industrial heating applications',
      'Custom-sheathed process and tank heating installations',
    ],
    technicalHighlights: [
      { label: 'Insulator Material', value: 'High-temperature-bearing porcelain insulators' },
      { label: 'Sheathing Options', value: 'Metallic steel, stainless steel, titanium' },
      { label: 'Configurations & Customization', value: 'Clamp or plate configurations; customized according to client requirements' },
    ],
    relatedServiceSlugs: ['thermal-calibration'],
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
    shortDescription: 'Ideal for air heating, air ovens, load banks, and still or moving air; aluminium fins maximize radiating surface area and stainless steel fins suit corrosive environments.',
    overview: 'Finned strip heaters are suited for air heating, air ovens, load banks, and still or moving air. Aluminium fins offer maximum radiating surface area for maximum heat transfer to your application, and stainless steel fins are available for corrosive environments.',
    applications: [
      'Air heating',
      'Air ovens',
      'Load banks',
      'Still or moving air applications',
    ],
    technicalHighlights: [
      { label: 'Aluminium Fins', value: 'Increased radiating surface area for maximum heat transfer' },
      { label: 'Stainless Steel Fins', value: 'Available for corrosive environments' },
    ],
    relatedServiceSlugs: ['thermal-calibration'],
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
    shortDescription: 'Rust-resistant sheath and Nickel Chrome ribbon band heaters up to 250°C and 3.6 watts/cm², with optional built-in insulation pad for plastic processing, medical, and lab equipment.',
    overview: 'ORGI Band Heaters are built with a rust-resistant sheath and top-quality Nickel Chrome ribbon, rated for a maximum of 3.6 watts/cm² and maximum operating temperature up to 250°C. Available with an optional built-in insulation pad to reduce power consumption.',
    applications: [
      'Plastic processing machinery',
      'Injection moulding',
      'Blow moulding',
      'Extruders',
      'Medical applications',
      'Laboratory equipment',
    ],
    technicalHighlights: [
      { label: 'Sheath & Element', value: 'Rust-resistant sheath with Nickel Chrome ribbon' },
      { label: 'Maximum Watt Density', value: '3.6 watts/cm²' },
      { label: 'Max Operating Temperature', value: 'Up to 250°C' },
      { label: 'Energy Saving Option', value: 'Optional built-in insulation pad to reduce power consumption' },
    ],
    relatedServiceSlugs: ['thermal-calibration'],
    relatedIndustrySlugs: ['industrial-manufacturing', 'process-industries', 'engineering'],
    image: '/images/catalogue/band-heaters.jpg',
  },
  {
    slug: 'nozzle-band-heaters',
    title: 'Nozzle Band Heaters',
    category: 'industrial-heating',
    categoryLabel: 'Industrial Heating Products',
    capacityRange: 'Mica, Plastic-Proof & Leaf-Proof',
    supportedBrands: 'Built to Customer Requirements',
    shortDescription: 'Available in Mica Nozzle Band Heaters, Plastic-Proof Nozzle Band Heaters, and Leaf-Proof Nozzle Band Heaters; custom-built to customer requirements.',
    overview: 'ORGI Nozzle Band Heaters are available in Mica Nozzle Band Heaters, Plastic-Proof Nozzle Band Heaters, and Leaf-Proof Nozzle Band Heaters. Every technically possible heater configuration is built according to customer requirements.',
    applications: [
      'Nozzle heating on injection moulding and extrusion equipment',
      'Custom heater configurations built per customer specification',
    ],
    technicalHighlights: [
      { label: 'Available Varieties', value: 'Mica Nozzle Band Heaters, Plastic-Proof Nozzle Band Heaters, Leaf-Proof Nozzle Band Heaters' },
      { label: 'Customization', value: 'Technically possible heater configurations built according to customer requirements' },
    ],
    relatedServiceSlugs: ['thermal-calibration'],
    relatedIndustrySlugs: ['industrial-manufacturing', 'engineering'],
    image: '/images/catalogue/nozzle-band-heaters.jpg',
  },
];

export function getAllEquipment() {
  return EQUIPMENT_ITEMS;
}

export function getEquipmentBySlug(slug) {
  if (!slug) return null;
  if (slug === 'temperature-sensors') {
    return EQUIPMENT_ITEMS.find((item) => item.slug === 'thermocouples') || null;
  }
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
