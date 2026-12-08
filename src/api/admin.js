// ═══════════════════════════════════════════════════════════════
//  ADMIN API — Panel de activación (solo platform admins)
//  El backend valida contra PLATFORM_ADMIN_EMAILS; un usuario
//  normal recibe 403 PLATFORM_ADMIN_ONLY.
// ═══════════════════════════════════════════════════════════════
import { api } from './client.js';

/**
 * Todas las orgs de la plataforma con su plan, seats y owner.
 * @returns {{ orgs: [...], plans: [...] }}
 */
export async function listAllOrgs() {
  return await api.get('/admin/orgs');
}

/**
 * Activa/cambia el tier de una org.
 * @param {string} orgId
 * @param {'starter'|'core'|'elite'|'enterprise'} plan
 */
export async function setOrgPlan(orgId, plan) {
  return await api.put(`/admin/orgs/${orgId}/plan`, { plan });
}
