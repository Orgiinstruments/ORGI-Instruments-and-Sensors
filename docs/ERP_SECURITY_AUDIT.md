# ORGI ERP — SECURITY & AUTHORIZATION AUDIT

## 1. Role & Identity Model
- **Roles (`src/lib/permissions.js`):** Strictly `ADMIN` and `STAFF`. Account lifecycle statuses (`PENDING`, `REJECTED`, `DISABLED`) are blocked from authentication.
- **Single Authorized Admin:** Only `jkporgi@gmail.com` (case-insensitive) can hold or authenticate with `ADMIN` privileges (`src/app/api/auth/[...nextauth]/route.js`, `src/app/actions/users.js`, `src/app/admin/users/page.jsx`).
- **Staff Registration:** `/api/auth/register` always assigns `role: 'PENDING'`, rejects `jkporgi@gmail.com` (`403`), and prevents duplicate emails (`409`).

## 2. Live JWT Session Revocation
- `jwt` callback in `src/app/api/auth/[...nextauth]/route.js` re-queries `db.user.findUnique` on every session check.
- Deleted users, `PENDING`/`REJECTED`/`DISABLED` users, or unauthorized `ADMIN`s are marked `token.revoked = true` and `session` returns `null` (fail-closed on DB errors).

## 3. ERP Server Action Authorization (`src/app/actions/erp.js`)
- `requireErpSession(false)`: Permits `ADMIN` or `STAFF` only (rejects `CUSTOMER`, `PENDING`, `REJECTED`, `DISABLED`, and unauthenticated callers).
- `requireErpSession(true)`: Permits `ADMIN` only for:
  - `createSupplier`, `createErpItem`, `createWarehouse`
  - `decideRequisition`, `decidePurchaseOrder`, `decidePaymentRequest`, `recordSupplierPayment`
  - `createJournalEntry`
- **Self-Approval Prevention:** `decideRequisition`, `decidePurchaseOrder`, `decidePaymentRequest`, and `recordApprovalDecision` explicitly throw if `requestedById === user.id` / `createdById === user.id`.
- **Customer Portal Isolation:** Customer accounts (`CUSTOMER`) are rejected by `requireErpSession()`.
