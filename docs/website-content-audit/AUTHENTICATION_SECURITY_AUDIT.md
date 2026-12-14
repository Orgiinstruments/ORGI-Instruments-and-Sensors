# AUTHENTICATION & SECURITY AUDIT — ORGI INSTRUMENTS & SENSORS

## 1. Scope & Verification Method
- **Method:** Static code & RBAC inspection of `src/app/api/auth/[...nextauth]/route.js`, `src/app/api/auth/register/route.js`, `src/app/actions/users.js`, `src/app/admin/users/page.jsx`, `src/lib/permissions.js`, plus `npm run lint` and `npm run build`.
- **Environment Constraint:** `DATABASE_URL` is not configured in `.env`, so live database-backed E2E tests could not be executed.

## 2. Security Checklist & Findings

| # | Requirement | Status | Evidence / Notes |
|---|---|---|---|
| 1 | Only `Jkporgi@gmail.com` can authenticate as `ADMIN` | **VERIFIED (Code)** | `route.js` normalizes email (`trim().toLowerCase()`) and throws if `user.role === 'ADMIN' && email !== 'jkporgi@gmail.com'`. |
| 2 | Admin account initialization does not overwrite existing password | **VERIFIED (Code)** | No hardcoded admin password in `route.js` or `register/route.js`. |
| 3 | Staff registration accepts name, email, password | **VERIFIED (Code)** | `register/route.js` validates `name`, `email`, `password` (`>= 8` chars), and `confirmPassword`. |
| 4 | Public registration always assigns `PENDING` | **VERIFIED (Code)** | `register/route.js` hardcodes `role: 'PENDING'` on the server, ignoring client-supplied roles, and blocks `jkporgi@gmail.com` (`403`). |
| 5 | `PENDING` users cannot sign in | **VERIFIED (Code)** | `route.js` `authorize()` throws `"Your account is pending administrator approval."` |
| 6 | Admin can approve and reject staff accounts | **VERIFIED (Code)** | `src/app/actions/users.js` (`approveStaffUser`, `rejectStaffUser`) + `/admin/users` UI buttons. |
| 7 | Approved staff can sign in | **VERIFIED (Code)** | `approveStaffUser` sets `role: 'STAFF'`, which passes `authorize()`. |
| 8 | `REJECTED` / `DISABLED` users cannot sign in | **VERIFIED (Code)** | `route.js` `authorize()` explicitly throws for `REJECTED` and `DISABLED`. |
| 9 | `STAFF` cannot access admin pages or admin server actions | **VERIFIED (Code)** | `users.js` (`assertAuthorizedAdmin`) and `/admin/users/page.jsx` enforce `role === 'ADMIN' && email === 'jkporgi@gmail.com'`. `permissions.js` restricts `users:*`, `settings:*`, `cms:write`, `*:delete` to `ADMIN`. |
| 10 | Direct API requests cannot bypass authorization | **VERIFIED (Code)** | Server actions and APIs check `getServerSession(authOptions)` + `assertAuthorizedAdmin()` / `assertPermission()`. |
| 11 | Existing sessions revalidated after rejection/disable | **VERIFIED (Code)** | `jwt` callback in `route.js` re-queries `db.user.findUnique` on every check, revoking `PENDING`, `REJECTED`, `DISABLED`, deleted users, or unauthorized `ADMIN`s (`token.revoked = true`), and `session` callback returns `null` (fail-closed on DB errors). |
| 12 | Passwords never exposed in API responses | **VERIFIED (Code)** | `authorize()` returns `{ id, name, email, role }`; `register/route.js` returns only status message. |
| 13 | Duplicate registrations handled safely | **VERIFIED (Code)** | `register/route.js` checks `db.user.findUnique({ where: { email } })` and returns `409`. |

## 3. Executed Checks
- `npm run lint`: **PASS** (Exit code `0` — `0 errors, 4 warnings`).
- `npm run build`: **PASS** (Exit code `0` — `✓ Compiled successfully in 103s`, TypeScript passed in `2.2s`, `57/57` static pages).
- **Live DB / E2E Tests:** **NOT EXECUTED** (blocked by missing `DATABASE_URL` in `.env`).

## 4. Recommendations
1. Run live E2E tests against a test PostgreSQL database once `DATABASE_URL` is configured.
2. Consider adding a `db.user.findUnique` role/status check in NextAuth's `jwt` callback if immediate mid-session revocation is required when an account is rejected or disabled.
