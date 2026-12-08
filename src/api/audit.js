// ═══════════════════════════════════════════════════════════════
//  AUDIT API — Cliente para log de auditoría
// ═══════════════════════════════════════════════════════════════
import { api } from './client.js';
import { getCurrentOrg } from './auth.js';

function orgPrefix() {
  const org = getCurrentOrg();
  if (!org?.id) throw new Error('No active organization');
  return `/orgs/${org.id}/audit`;
}

/**
 * Lista eventos del audit log con filtros opcionales.
 *
 * @param {object} opts
 * @param {string} [opts.action]     - 'create' | 'update' | 'delete' | 'login' | 'import'
 * @param {string} [opts.entityType] - 'module_entry' | 'kpi_snapshot' | ...
 * @param {string} [opts.entityId]
 * @param {string} [opts.userId]
 * @param {string} [opts.from]       - ISO date
 * @param {string} [opts.to]         - ISO date
 * @param {number} [opts.limit]
 * @param {number} [opts.offset]
 */
export async function listEvents({
  action, entityType, entityId, userId, from, to, limit = 50, offset = 0,
} = {}) {
  const query = { limit, offset };
  if (action) query.action = action;
  if (entityType) query.entityType = entityType;
  if (entityId) query.entityId = entityId;
  if (userId) query.userId = userId;
  if (from) query.from = from;
  if (to) query.to = to;
  return await api.get(orgPrefix(), { query });
}

/**
 * Resumen de conteos por acción (últimos N días).
 */
export async function getSummary(days = 30) {
  return await api.get(`${orgPrefix()}/summary`, { query: { days } });
}
