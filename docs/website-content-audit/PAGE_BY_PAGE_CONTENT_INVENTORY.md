# REPORT 03 — PAGE-BY-PAGE CONTENT INVENTORY

## PAGE 1: Home (`/`) — `src/app/page.jsx`
- **Metadata:** Title: `ORGI Instruments & Sensors | Industrial Instrumentation & Calibration`
- **Section 01: Hero (`src/components/Hero.jsx`)**
  - H1: `ORGI` / `INSTRUMENTS & SENSORS`
  - Tagline: `Precision in Measurement. Confidence in Every Result.`
  - Description: `ORGI Instruments & Sensors provides industrial instrumentation and measurement-related solutions, supporting businesses with reliable instruments, technical expertise and calibration services.`
  - CTAs: `REQUEST RFQ` (`/contact`), `Our Services` (`/services`)
  - Pillars: `Temperature (Controllers & Sensors)`, `Pressure (Gauges & Transmitters)`, `Electrical (Measurement & Testing)`, `Calibration (Reliable Lab Services)`
  - Background Image: `/images/orgi-hero-bg.jpg`
- **Section 02: TrustSection (`src/components/TrustSection.jsx`)**
  - Cards: `Measurement Accuracy (Precision)`, `Instrumentation Expertise (Temp & Pressure)`, `Electrical Measurement (Diagnostics)`, `Customer Support (9:30 AM – 5:30 PM, Ambattur, Chennai)`
- **Section 03: Services (`src/components/Services.jsx`)**
  - Heading: `Instrumentation & Calibration Services.`
  - Renders 6 services from `CORE_SERVICES` (`src/data/servicesData.js`).
- **Section 04: EngineeringWorkflow (`src/components/EngineeringWorkflow.jsx`)**
  - Steps: `01 REQUIREMENT`, `02 INSPECTION`, `03 SOLUTION`, `04 EXECUTION`, `05 TESTING`, `06 HANDOVER`.
- **Section 05: Industries (`src/components/Industries.jsx`)**
  - Cards: `Industrial Manufacturing`, `Engineering`, `Process Industries`, `Electrical & Instrumentation`.
- **Section 06: Technical Capabilities (`src/components/ProjectsGallery.jsx`)**
  - Renders 4 capability cards from `TECHNICAL_CAPABILITIES` (`src/data/projectsData.js`) when `DEFAULT_PROJECTS` is empty.
- **Section 07: WhyChooseUs (`src/components/WhyChooseUs.jsx`)**
  - Reasons: `Measurement Expertise`, `Reliable Calibration`, `Quality-Focused Operations`, `Responsive Customer Support`.
- **Section 08: ServiceFinder (`src/components/ServiceFinder.jsx`)**
  - 6 quick-select links to `/contact?service=...`.

## PAGE 2: About Us (`/about`) — `src/app/about/page.jsx`
- Renders `About.jsx`, `VisionMission.jsx`, `QualitySafety.jsx`, `CompanyResources.jsx`.
- Covers company introduction, 6 capabilities, 4 values (`ACCURACY`, `INTEGRITY`, `COMPETENCE`, `SUPPORT`), Vision & Mission, and Quality Assurance.

## PAGE 3: Products / Equipment (`/equipment` & `/equipment/[slug]`)
- Renders `EquipmentCatalogView.jsx` with 6 product categories/items from `src/lib/equipmentData.js`.

## PAGE 4: Services (`/services` & `/services/[slug]`)
- Renders `Services.jsx` and `WhyChooseUs.jsx` with 6 services from `src/data/servicesData.js`.

## PAGE 5: Industries (`/industries` & `/industries/[slug]`)
- Renders `Industries.jsx` with 4 industry sectors.

## PAGE 6: Quality (`/quality`) — `src/app/quality/page.jsx`
- Header: `Quality & Technical Competence`
- **NABL Certificate Card:** `Certificate No. CC-2554`, emblem `/images/nabl-cc-2554.jpg`, link to `/certificates/Certificate_CC-2554.pdf`.
- Quality & safety procedure sections.

## PAGE 7: Contact (`/contact`) — `src/app/contact/page.jsx` & `src/components/Contact.jsx`
- Displays `ORGI Instruments & Sensors`, Ambattur Chennai address, `+91 9444386671` / `+91 9364460299`, `orginabllab@gmail.com`, WhatsApp link, `9:30 AM – 5:30 PM`, Google Maps embed & link (`https://goo.gl/maps/sh1w1tBr`), and RFQ enquiry form.
