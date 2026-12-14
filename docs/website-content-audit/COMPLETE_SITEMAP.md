# REPORT 02 — COMPLETE NAVIGATION SITEMAP

## 1. Header Navigation (`src/components/Navbar.jsx`)
- **Brand Logo & Text:** `ORGI` / `INSTRUMENTS & SENSORS` (`/images/orgi-logo.jpg`) → `/`
- **Top-Level Menu Items:**
  1. `Home` → `/`
  2. `About` → `/about`
  3. `Products` → `/equipment` (Dropdown):
     - `Temperature Controllers` → `/equipment/temperature-controllers`
     - `Pressure Transmitters` → `/equipment/pressure-transmitters`
     - `Temperature Sensors` → `/equipment/temperature-sensors`
     - `Pressure Gauges` → `/equipment/pressure-gauges`
     - `Electrical Measurement Instruments` → `/equipment/electrical-measurement-instruments`
     - `View All Products & Instruments` → `/equipment`
  4. `Services` → `/services` (Dropdown):
     - `Electrical Measurement Calibration` → `/services/electrical-measurement-calibration`
     - `Temperature Calibration` → `/services/temperature-calibration`
     - `Pressure Instrument Calibration` → `/services/pressure-instrument-calibration`
     - `Instrument Testing & Inspection` → `/services/instrument-testing-inspection`
     - `Technical Support & Field Service` → `/services/technical-support`
     - `Annual Calibration Contracts (AMC)` → `/services/amc`
  5. `Industries` → `/industries` (Dropdown):
     - `Industrial Manufacturing` → `/industries/industrial-manufacturing`
     - `Engineering` → `/industries/engineering`
     - `Process Industries` → `/industries/process-industries`
     - `Electrical & Instrumentation` → `/industries/electrical-instrumentation`
  6. `Quality` → `/quality`
  7. `Contact` → `/contact`
- **Header Actions:** Global Search (`GlobalSearch.jsx`), `Request RFQ` CTA → `/contact` (No public Login link).

## 2. Footer Navigation (`src/components/Footer.jsx`)
- **Navigation Column:** `About Us` (`/about`), `Products & Instruments` (`/equipment`), `Calibration & Services` (`/services`), `Industries Served` (`/industries`), `Quality & Competence` (`/quality`), `Contact Us` (`/contact`).
- **Services Column:** `Electrical Calibration`, `Temperature Calibration`, `Pressure Calibration`, `Testing & Inspection`.
- **Location & Hours Column:** Ambattur, Chennai (`9:30 AM – 5:30 PM`), `Open in Google Maps` (`https://goo.gl/maps/sh1w1tBr`).

## 3. Non-Public / Direct Routes
- **Auth:** `/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/verify-email`, `/auth/signout`, `/admin/login`, `/staff/login`
- **Admin (`/admin/*`):** Dashboard, Users, Content, Settings, Services, Equipment, Industries, Projects, Clients, Testimonials, Certifications, Inquiries, Quotations, Work Orders, Billing, AMCs, Inventory, Field Service, Documents, Media, Activity.
- **Portal (`/portal/*`):** Overview, Assets, Billing, Equipment, Invoices, Quotations, Requests, Service Requests, Work Orders.
