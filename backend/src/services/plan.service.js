// ═══════════════════════════════════════════════════════════════
//  PLAN SERVICE — Enforcement de tiers (sectores + seats)
//
//  Chokepoints donde se usa:
//   - module.service.getModule / listModules  → gating de sector
//   - import.service                          → gating de sector
//   - routes/finance, intelligence, export    → gating de sector
//   - routes/users (invites), auth (accept)   → límite de seats
//   - routes/orgs GET /:orgId/plan            → estado para la UI
// ═══════════════════════════════════════════════════════════════
import { query } from '../db/pool.js';
import { planConfig, maxSeats } from '../config/plans.js';
import { ForbiddenError, NotFoundError } from '../utils/errors.js';

const SECTOR_LABELS = {
  ia: 'Inteligencia Artificial',
  gestion: 'Gestión de Personal',
  conta: 'Contabilidad',
  mkt: 'Marketing',
  web: 'Infraestructura Web',
  legal: 'Departamento Legal',
};

/**
 * Lee el plan de la org y devuelve { plan, config }.
 */
export async function getOrgPlan(orgId) {
  const result = await query('SELECT plan FROM orgs WHERE id = $1 LIMIT 1', [orgId]);
  const row = result.rows[0];
  if (!row) throw new NotFoundError('Organization not found', 'ORG_NOT_FOUND');
  return { plan: row.plan, config: planConfig(row.plan) };
}

/**
 * Sectores habilitados para la org (array de códigos).
 */
export async function allowedSectors(orgId) {
  const { config } = await getOrgPlan(orgId);
  return config.sectors;
}

/**
 * Lanza 403 SECTOR_NOT_IN_PLAN si el sector no está en el plan.
 */
export async function assertSectorAllowed(orgId, sector) {
  const { plan, config } = await getOrgPlan(orgId);
  if (!config.sectors.includes(sector)) {
    throw new ForbiddenError(
      `El sector "${SECTOR_LABELS[sector] || sector}" no está incluido en tu plan ${config.label}.`,
      'SECTOR_NOT_IN_PLAN',
    );
  }
}

/**
 * Uso de seats: usuarios activos + invitaciones pendientes vigentes.
 * Las invitaciones cuentan porque cada una es un seat comprometido.
 */
export async function seatUsage(orgId) {
  const [users, invites] = await Promise.all([
    query(
      'SELECT COUNT(*)::int AS n FROM users WHERE org_id = $1 AND is_active = TRUE',
      [orgId],
    ),
    query(`
      SELECT COUNT(*)::int AS n FROM org_invites
      WHERE org_id = $1 AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > NOW()
    `, [orgId]),
  ]);
  return {
    activeUsers: users.rows[0].n,
    pendingInvites: invites.rows[0].n,
  };
}

/**
 * Lanza 403 SEAT_LIMIT_REACHED si no queda seat disponible para
 * sumar un usuario más (invitar, aceptar invite o reactivar).
 *
 * @param {object} opts
 * @param {boolean} opts.countPendingInvites - true al CREAR invites
 *   (cada invite compromete un seat); false al aceptar/reactivar
 *   (el seat ya estaba comprometido por la invitación).
 */
export async function assertSeatAvailable(orgId, { countPendingInvites = true } = {}) {
  const { plan, config } = await getOrgPlan(orgId);
  const limit = maxSeats(plan);
  const { activeUsers, pendingInvites } = await seatUsage(orgId);
  const used = activeUsers + (countPendingInvites ? pendingInvites : 0);
  if (used >= limit) {
    throw new ForbiddenError(
      `Alcanzaste el límite de ${limit} usuario${limit === 1 ? '' : 's'} de tu plan ${config.label}. Contacta al equipo comercial para ampliar seats.`,
      'SEAT_LIMIT_REACHED',
    );
  }
}

/**
 * Estado completo del plan para la UI (sección Plan & Uso).
 */
export async function planStatus(orgId) {
  const { plan, config } = await getOrgPlan(orgId);
  const { activeUsers, pendingInvites } = await seatUsage(orgId);
  const total = maxSeats(plan);
  return {
    plan,
    label: config.label,
    portal: config.portal,
    sectors: config.sectors,
    sectorLabels: SECTOR_LABELS,
    seats: {
      base: config.baseSeats,
      collaborator: config.collabSeats,
      total,
      activeUsers,
      pendingInvites,
      available: Math.max(0, total - activeUsers - pendingInvites),
    },
  };
}
