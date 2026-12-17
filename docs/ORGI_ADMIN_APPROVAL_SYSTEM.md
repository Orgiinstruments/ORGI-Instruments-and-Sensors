# ORGI ADMIN APPROVAL SYSTEM
- **Central Approval Centre:** `/admin/approvals` consolidates pending Staff registrations, Purchase Requisitions, Purchase Orders, Supplier Payment Requests, and AI Proposals.
- **Modes (`src/lib/erp/approvalEngine.js`):** `AMOUNT_BASED`, `FIXED_SEQUENTIAL`, `MANUAL_ASSIGNMENT`.
- **Controls:** Self-approval prevention, `ADMIN`-only (`jkporgi@gmail.com`) decision authority, separate purchase vs. payment approval workflows.
