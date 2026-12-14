# REPORT 08 — CONTENT QUALITY AUDIT

## CRITICAL
- **Database Not Connected (`DATABASE_URL`):** PostgreSQL `DATABASE_URL` is not configured in `.env`. Dynamic CMS content, enquiry submission persistence, authentication, and admin/portal CRUD cannot be executed until `DATABASE_URL` is provided.
- **NABL Accreditation Validity (`CC-2554`):** `Certificate_CC-2554.pdf` is linked on `/quality`, but its validity dates and accredited scope parameters must be verified by ORGI before claiming active accreditation.

## HIGH
- **Product Specifications:** `src/lib/equipmentData.js` contains general category descriptions without verified OEM model numbers, datasheets, or exact accuracy/range tables.
- **GSTIN:** Intentionally left blank in `src/lib/companyConfig.js` pending owner verification.

## MEDIUM
- **Remaining Old Copy in Secondary Components:** `CompanyResources.jsx` and `EquipmentCatalogView.jsx` still contain a few secondary phrases (e.g., "industrial machinery" / FAQ items) that should be reviewed during final content sign-off.
- **Production Domain (`NEXT_PUBLIC_SITE_URL`):** Currently defaults to `http://localhost:3000` in `layout.jsx`, `robots.js`, and `sitemap.js` until a verified ORGI domain is provided.

## LOW
- **Unused Duplicate Asset:** `/images/orgi-logo.jpeg` can be removed if `/images/orgi-logo.jpg` is the canonical logo.
