# ORGI ERP — DATABASE MIGRATION GUIDE

## 1. Current Database State
- **Provider:** PostgreSQL (Supabase Session Pooler configured in `.env`).
- **Migration History:** `prisma/migrations/` does not exist; the database was previously synced with `npx prisma db push`.
- **Precision:** All new ERP monetary fields use `Decimal(14, 2)` and quantities use `Decimal(14, 4)`. Legacy customer `InvoiceItem` / `Payment` `Float` fields were intentionally left untouched to avoid destructive alterations to existing customer billing tables.

## 2. Safe Non-Destructive Deployment Steps
1. **Back up** the Supabase PostgreSQL database from **Supabase Dashboard → Database → Backups** (or `pg_dump`) before applying any schema change.
2. **Stop running dev servers** (`next dev`) so `query_engine-windows.dll.node` is unlocked.
3. **Generate Prisma Client:**
   ```bash
   npx prisma generate
   ```
4. **Validate Schema:**
   ```bash
   npx prisma validate
   ```
5. **Sync Schema (Non-Destructive Additive Push):**
   ```bash
   npx prisma db push
   ```
   *(All new ERP tables are additive; no existing tables or columns are dropped.)*
6. **Enable RLS on New Tables (Supabase SQL Editor):**
   Run the `ENABLE ROW LEVEL SECURITY` loop on `public` tables so Supabase's public Data API remains locked down while Prisma connects as `postgres`.
