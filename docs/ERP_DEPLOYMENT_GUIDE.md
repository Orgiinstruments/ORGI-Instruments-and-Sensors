# ORGI ERP — DEPLOYMENT GUIDE

## 1. Required Environment Variables (`.env`)
- `DATABASE_URL`: Supabase Session Pooler PostgreSQL URI (`aws-0-ap-southeast-2.pooler.supabase.com:5432`)
- `DIRECT_URL`: PostgreSQL URI for Prisma CLI
- `NEXTAUTH_URL`: Deployed canonical URL (e.g. `https://<verified-domain>`)
- `NEXTAUTH_SECRET`: Cryptographic secret for JWT signing
- `NEXT_PUBLIC_SITE_URL`: Verified ORGI production domain (optional; defaults to `http://localhost:3000`)

## 2. Deployment Checklist
1. Take a Supabase database backup before pushing schema changes.
2. Ensure no local `next dev` process is locking `node_modules/.prisma/client/query_engine-windows.dll.node`.
3. Run:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
4. Enable RLS on all `public` tables in Supabase SQL Editor.
5. Provision `jkporgi@gmail.com` as `ADMIN` (if not already present) and change initial password immediately.
6. Run `npm run build` and `npm run start`.
7. Run `npx playwright test` against the running server.
