# ORGI DEPLOYMENT GUIDE
1. Stop running `next dev` processes and run `npx prisma generate` and `npx prisma db push`.
2. Enable RLS on all `public` tables in Supabase SQL Editor.
3. Configure `DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_SITE_URL`, and optional `SMTP_*` in `.env`.
4. Run `npm run build` and `npm run start`.
