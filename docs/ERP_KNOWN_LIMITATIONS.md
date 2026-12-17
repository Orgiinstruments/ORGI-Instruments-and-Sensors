# ORGI ERP — KNOWN LIMITATIONS

1. **Prisma Client Generation Lock (`EPERM`):** `npx prisma generate` cannot overwrite `query_engine-windows.dll.node` while `next dev` is running on Windows; stop `next dev` before running `npx prisma generate` and `npx prisma db push`.
2. **External Integrations Not Included:**
   - **Automated GST Portal Filing:** GST calculations (CGST/SGST/IGST) and GSTIN format validation are implemented, but live GSTN portal filing/verification is not connected.
   - **Automated Bank Transfers:** Payment requests, independent Admin approval, and UTR/reference recording are implemented, but live bank API payouts (NEFT/RTGS/UPI) are not connected.
3. **Secondary UI Pages:** Core ERP workflows (`/admin/erp`, `/suppliers`, `/requisitions`, `/purchase-orders`, `/grn`, `/inventory`, `/invoices`, `/payments`, `/accounting`) are implemented with UI + server actions. Dedicated UI pages for RFQ side-by-side comparison, standalone Expense entry, Trial Balance/P&L/Balance Sheet exports, and Approval Policy configuration UI can be added incrementally on top of the already-created Prisma models and `approvalEngine.js` / `erp.js` backend functions.
4. **Live E2E Verification:** Playwright E2E tests have not yet been executed against a live server with the new ERP tables pushed to Supabase.
