/**
 * ORGI Instruments & Sensors — Authoritative Role-Permission Matrix
 *
 * Simplified RBAC: ADMIN (Owner) and STAFF only.
 * Unapproved registrations have role 'PENDING' and zero permissions.
 */

export const ROLES = {
  ADMIN: 'ADMIN',
  STAFF: 'STAFF',
  PENDING: 'PENDING',
};

/**
 * Permission definitions.
 * Each permission maps to ['ADMIN'] (owner-only) or ['ADMIN', 'STAFF'].
 */
export const PERMISSIONS = {
  // ── Users & Settings (Owner Only) ────────────────────────────────────────
  'users:read':             ['ADMIN'],
  'users:write':            ['ADMIN'],
  'users:delete':           ['ADMIN'],
  'settings:read':          ['ADMIN'],
  'settings:write':         ['ADMIN'],

  // ── CMS Content ──────────────────────────────────────────────────────────
  'cms:read':               ['ADMIN', 'STAFF'],
  'cms:write':              ['ADMIN'],
  'projects:write':         ['ADMIN'],
  'services:write':         ['ADMIN'],
  'testimonials:write':     ['ADMIN'],
  'certifications:write':   ['ADMIN'],
  'clients:write':          ['ADMIN'],

  // ── CRM / Inquiries ───────────────────────────────────────────────────────
  'inquiries:read':         ['ADMIN', 'STAFF'],
  'inquiries:write':        ['ADMIN', 'STAFF'],
  'inquiries:delete':       ['ADMIN'],

  // ── Quotations ────────────────────────────────────────────────────────────
  'quotations:read':        ['ADMIN', 'STAFF'],
  'quotations:create':      ['ADMIN', 'STAFF'],
  'quotations:status':      ['ADMIN', 'STAFF'],
  'quotations:convert':     ['ADMIN', 'STAFF'],
  'quotations:delete':      ['ADMIN'],

  // ── Work Orders ───────────────────────────────────────────────────────────
  'workorders:read':        ['ADMIN', 'STAFF'],
  'workorders:create':      ['ADMIN', 'STAFF'],
  'workorders:write':       ['ADMIN', 'STAFF'],
  'workorders:assign':      ['ADMIN'],
  'workorders:delete':      ['ADMIN'],

  // ── Inventory ─────────────────────────────────────────────────────────────
  'inventory:read':         ['ADMIN', 'STAFF'],
  'inventory:issue':        ['ADMIN', 'STAFF'],
  'inventory:return':       ['ADMIN', 'STAFF'],
  'inventory:receive':      ['ADMIN', 'STAFF'],
  'inventory:adjust':       ['ADMIN'],
  'inventory:write':        ['ADMIN'],

  // ── Field Service / AMC ───────────────────────────────────────────────────
  'fieldservice:read':      ['ADMIN', 'STAFF'],
  'fieldservice:assign':    ['ADMIN'],
  'fieldservice:execute':   ['ADMIN', 'STAFF'],
  'amc:read':               ['ADMIN', 'STAFF'],
  'amc:write':              ['ADMIN'],

  // ── Billing / Invoices ────────────────────────────────────────────────────
  'billing:read':           ['ADMIN', 'STAFF'],
  'billing:create':         ['ADMIN', 'STAFF'],
  'billing:payment':        ['ADMIN', 'STAFF'],
  'billing:cancel':         ['ADMIN'],

  // ── Dashboard ─────────────────────────────────────────────────────────────
  'dashboard:read':         ['ADMIN', 'STAFF'],

  // ── Documents / Equipment ─────────────────────────────────────────────────
  'documents:read':         ['ADMIN', 'STAFF'],
  'equipment:read':         ['ADMIN', 'STAFF'],
  'equipment:write':        ['ADMIN'],
};

/**
 * Check if a user role has a specific permission.
 *
 * @param {string} role - The user's role from the database session
 * @param {string} permission - The permission key from PERMISSIONS
 * @returns {boolean}
 */
export function hasPermission(role, permission) {
  const allowedRoles = PERMISSIONS[permission];
  if (!allowedRoles) {
    console.error(`[RBAC] Unknown permission requested: '${permission}'`);
    return false;
  }
  return allowedRoles.includes(role);
}

/**
 * Server-side permission assertion.
 * Throws an error if the role does not have the required permission.
 * Use this inside server actions and API routes.
 *
 * @param {string} role
 * @param {string} permission
 */
export function assertPermission(role, permission) {
  if (!hasPermission(role, permission)) {
    throw new Error(
      `Forbidden: Role '${role}' does not have permission '${permission}'.`
    );
  }
}
