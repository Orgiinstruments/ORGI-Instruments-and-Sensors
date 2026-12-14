# REPORT 06 — FORMS AND INTERACTIVE ELEMENTS

## 1. Contact / RFQ Form (`src/components/Contact.jsx`)
- **Fields:** Email Address (`required`), Phone (`required`), Service Required (dropdown: `Electrical Measurement Calibration`, `Temperature Calibration`, `Pressure Instrument Calibration`, `Instrument Testing & Inspection`, `Technical Support & Field Service`, `Annual Calibration Contracts (AMC)`, `Other Solutions`), Project Description (`required`).
- **Action:** Submits to `/api/contact` / `src/app/actions/contact.js`.
- **Note:** Requires `DATABASE_URL` to persist enquiries to PostgreSQL.

## 2. Direct Contact Actions
- **Phone Links:** `tel:+919444386671`, `tel:+919364460299` (Footer, Contact page, MobileActionBar).
- **Email Link:** `mailto:orginabllab@gmail.com` (Footer, Contact page).
- **WhatsApp Links:** `https://wa.me/919444386671?text=...` (Hero, Footer, Contact page, MobileActionBar).
- **Google Maps:** `https://goo.gl/maps/sh1w1tBr` + embedded Google Maps iframe on `/contact`.

## 3. Authentication Forms
- **Staff Login:** `/staff/login` → redirects to `/auth/login` (Email + Password, CredentialsProvider).
- **Admin Login:** `/admin/login` (Email + Password).
- **Registration:** `/auth/register` (creates `PENDING` user; blocked from login until `ADMIN` approves).
- **Google OAuth:** Completely removed.
