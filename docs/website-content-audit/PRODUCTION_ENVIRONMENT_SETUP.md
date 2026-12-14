# PRODUCTION ENVIRONMENT SETUP — ORGI INSTRUMENTS & SENSORS

## Required Environment Variables

### 1. Database (Runtime & Seeding)
- `DATABASE_URL` — PostgreSQL connection string used by Prisma Client at runtime and by `prisma/seed.js`.
- `DIRECT_URL` — Direct PostgreSQL connection string required by `prisma/schema.prisma` (`directUrl = env("DIRECT_URL")`) for Prisma CLI operations (`npx prisma validate`, `npx prisma migrate deploy`).

### 2. Authentication (Runtime)
- `NEXTAUTH_SECRET` — Cryptographic secret used by `next-auth` to sign JWT session tokens.
- `NEXTAUTH_URL` — Canonical base URL of the deployed application (e.g., `https://<verified-domain>`).

### 3. Site & SEO (Build-Time & Runtime)
- `NEXT_PUBLIC_SITE_URL` — Verified production domain for `metadataBase`, `robots.js`, `sitemap.js`, and canonical URLs. Falls back to `http://localhost:3000` if unset.

### 4. Email Notifications (Runtime, Optional)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — Used by `src/lib/email.js` (`nodemailer`) for enquiry notifications and password reset / verification emails.

## Build-Time vs Runtime
- **Build-Time:** `NEXT_PUBLIC_SITE_URL` (optional; defaults to `http://localhost:3000`). Public routes (`/services/[slug]`, `/`, `/about`, `/quality`) safely fall back to static ORGI datasets when `DATABASE_URL` is not set.
- **Runtime:** `DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL` are required for authentication, enquiries, admin dashboard, and customer/staff portal.
