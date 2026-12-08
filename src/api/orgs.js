// ═══════════════════════════════════════════════════════════════
//  ORGS API — Cliente para datos y settings de la organización
// ═══════════════════════════════════════════════════════════════
import { api } from './client.js';
import { getCurrentOrg } from './auth.js';

function orgId() {
  const org = getCurrentOrg();
  if (!org?.id) throw new Error('No active organization');
  return org.id;
}

/**
 * Obtiene los datos completos de la organización actual.
 */
export async function getOrg() {
  return await api.get(`/orgs/${orgId()}`);
}

/**
 * Estado del plan: tier, sectores habilitados y uso de seats.
 * @returns {{ plan, label, portal, sectors, sectorLabels, seats }}
 */
export async function getPlanInfo() {
  return await api.get(`/orgs/${orgId()}/plan`);
}

/**
 * Actualiza datos de la organización (name, rfc, settings).
 * Solo owner/admin. `settings` se mergea con el JSONB existente.
 *
 * @param {object} patch - { name?, rfc?, settings? }
 */
export async function updateOrg(patch = {}) {
  const body = {};
  if (patch.name !== undefined) body.name = patch.name;
  if (patch.rfc !== undefined) body.rfc = patch.rfc;
  if (patch.settings !== undefined) body.settings = patch.settings;
  return await api.put(`/orgs/${orgId()}`, body);
}
