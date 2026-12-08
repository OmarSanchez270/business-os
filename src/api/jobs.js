// ═══════════════════════════════════════════════════════════════
//  JOBS API — Cliente para sistema de IA Jobs (Phase C)
// ═══════════════════════════════════════════════════════════════
import { api } from './client.js';
import { getCurrentOrg } from './auth.js';

function orgPrefix() {
  const org = getCurrentOrg();
  if (!org?.id) throw new Error('No active organization');
  return `/orgs/${org.id}/jobs`;
}

/**
 * Lista jobs.
 * @param {object} options
 * @param {string|string[]} options.status  - filtro por status
 * @param {string} options.type              - filtro por tipo
 * @param {number} options.limit, offset
 */
export async function listJobs({ status, type, limit = 50, offset = 0 } = {}) {
  const query = { limit, offset };
  if (status) query.status = Array.isArray(status) ? status.join(',') : status;
  if (type) query.type = type;
  return await api.get(orgPrefix(), { query });
}

/**
 * Conteos por status (badge en UI).
 */
export async function getStats() {
  return await api.get(`${orgPrefix()}/stats`);
}

/**
 * Catálogo de tipos disponibles (para el dropdown de "Ejecutar Job").
 */
export async function listTypes() {
  return await api.get(`${orgPrefix()}/types`);
}

/**
 * Crea un job nuevo. Lo deja pending para que el runner lo agarre.
 *
 * @param {string} type  - 'recompute_finance' | 'run_intelligence' | etc.
 * @param {object} options - { params, requiresApproval, scheduledAt, module }
 */
export async function createJob(type, { params = {}, requiresApproval, scheduledAt, module } = {}) {
  const body = { type, params };
  if (requiresApproval !== undefined) body.requiresApproval = requiresApproval;
  if (scheduledAt) body.scheduledAt = scheduledAt;
  if (module) body.module = module;
  return await api.post(orgPrefix(), body);
}

export async function getJob(jobId) {
  return await api.get(`${orgPrefix()}/${jobId}`);
}

export async function approveJob(jobId) {
  return await api.post(`${orgPrefix()}/${jobId}/approve`);
}

export async function cancelJob(jobId, { reason } = {}) {
  return await api.post(`${orgPrefix()}/${jobId}/cancel`, reason ? { reason } : {});
}

export async function runNow(jobId) {
  return await api.post(`${orgPrefix()}/${jobId}/run-now`);
}
