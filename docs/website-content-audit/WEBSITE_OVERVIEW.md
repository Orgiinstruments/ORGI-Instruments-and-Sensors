# REPORT 01 — WEBSITE OVERVIEW

## 1. Technology Stack
- **Frontend Framework:** Next.js `16.2.12` (App Router, Turbopack), React `19.2.6`
- **Styling:** Tailwind CSS `3.4.19`, PostCSS `8.5.25`, `src/index.css`
- **Animations:** GSAP `3.15.0` (`@gsap/react` `2.1.2`), Lenis `1.3.25` smooth scrolling
- **Icons:** `lucide-react` `1.17.0`
- **Authentication:** `next-auth` `4.24.15` (CredentialsProvider, JWT strategy, `@auth/prisma-adapter`)
- **Database / ORM:** Prisma `5.22.0` (`@prisma/client` `5.22.0`), PostgreSQL schema (`prisma/schema.prisma`)
- **PDF & Email:** `jspdf` `4.2.1`, `jspdf-autotable` `5.0.8`, `nodemailer` `9.1.1`
- **Testing:** Playwright `@playwright/test` `1.63.0` (`e2e/*.spec.js`)

## 2. Project Architecture
- **Entry & Root Layout:** `src/app/layout.jsx` wraps the app in `AuthProvider`, `I18nProvider`, `SmoothScroller`, `CMSProvider`, `Navbar`, `<main id="main-content">`, `Footer`, and `MobileActionBar`.
- **Centralized Company Config:** `src/lib/companyConfig.js` (`DEFAULT_COMPANY_PROFILE` + `getCompanyProfile()`). Returns defaults immediately when `DATABASE_URL` is not set.
- **RBAC:** `src/lib/permissions.js` (`ADMIN`, `STAFF`, `PENDING` roles).
- **Data Fallbacks:** `src/data/servicesData.js`, `src/lib/equipmentData.js`, `src/data/projectsData.js`.
- **Route Groups:**
  - Public Website: `/`, `/about`, `/equipment`, `/equipment/[slug]`, `/services`, `/services/[slug]`, `/industries`, `/industries/[slug]`, `/projects`, `/projects/[slug]`, `/capabilities`, `/quality`, `/contact`
  - Authentication: `/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/verify-email`, `/auth/signout`, `/admin/login`, `/staff/login`
  - Admin Dashboard: `/admin/*` (35 routes)
  - Customer/Staff Portal: `/portal/*` (13 routes)

## 3. Route Summary
- **Total `page.jsx` Routes Discovered:** 69
- **Public Pages:** 13 routes (including dynamic `[slug]` routes)
- **Auth Routes:** 8 routes
- **Admin Routes:** 35 routes
- **Portal Routes:** 13 routes
- **API / Metadata Routes:** `src/app/robots.js`, `src/app/sitemap.js`, `src/app/api/*`
- **Database Status:** `DATABASE_URL` is not configured in `.env` in this environment; all public pages render using static/fallback datasets.
