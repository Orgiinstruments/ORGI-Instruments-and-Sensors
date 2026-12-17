# ORGI SECURITY AND PERMISSIONS
- **Roles:** `ADMIN` (single authorized owner `jkporgi@gmail.com`) and `STAFF` (approved staff).
- **Lifecycle Statuses:** `PENDING`, `REJECTED`, `DISABLED` blocked at login and by live JWT DB revalidation.
- **Server Enforcement:** `requireGovernanceSession(true)` in `src/app/actions/governance.js` and `requireErpSession(true)` in `src/app/actions/erp.js`.
