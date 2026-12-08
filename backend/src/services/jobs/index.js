// ═══════════════════════════════════════════════════════════════
//  JOBS SERVICE — CRUD + acciones sobre ia_jobs
// ═══════════════════════════════════════════════════════════════
import { query, transaction } from '../../db/pool.js';
import { NotFoundError, BadRequestError } from '../../utils/errors.js';
import { JOB_REGISTRY, JOB_TYPES } from './handlers.js';
import { createNotificationForJob } from './notifications.js';

/**
 * Lista jobs de una org, opcionalmente filtrados.
 */
export async function listJobs(orgId, { status = null, type = null, limit = 50, offset = 0 } = {}) {
  let sql = `
    SELECT id, type, title, module, sector, status, requires_approval,
           params, result, impact, confidence, error,
           scheduled_at, started_at, completed_at, approved_at,
           triggered_by, created_at, updated_at
    FROM ia_jobs
    WHERE org_id = $1
  `;
  const params = [orgId];
  let idx = 2;

  if (status) {
    if (Array.isArray(status)) {
      sql += ` AND status = ANY($${idx}::text[])`;
      params.push(status);
    } else {
      sql += ` AND status = $${idx}`;
      params.push(status);
    }
    idx++;
  }
  if (type) {
    sql += ` AND type = $${idx}`;
    params.push(type);
    idx++;
  }

  sql += ` ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
  params.push(limit, offset);

  const [jobsResult, countResult] = await Promise.all([
    query(sql, params),
    query('SELECT COUNT(*)::int AS total FROM ia_jobs WHERE org_id = $1', [orgId]),
  ]);

  return {
    jobs: jobsResult.rows,
    pagination: { total: countResult.rows[0].total, limit, offset },
  };
}

/**
 * Detalle de un job.
 */
export async function getJob(orgId, jobId) {
  const result = await query(`
    SELECT id, type, title, module, sector, status, requires_approval,
           params, result, impact, confidence, error,
           scheduled_at, started_at, completed_at, approved_at,
           triggered_by, created_at, updated_at
    FROM ia_jobs
    WHERE org_id = $1 AND id = $2
  `, [orgId, jobId]);

  if (result.rowCount === 0) {
    throw new NotFoundError('Job not found', 'JOB_NOT_FOUND');
  }
  return result.rows[0];
}

/**
 * Crea un job nuevo. Lo deja en 'pending' para que el runner lo agarre.
 *
 * @param {string} orgId
 * @param {object} input
 *   { type, params?, scheduledAt?, requiresApproval?, triggeredBy?, userId? }
 */
export async function createJob(orgId, {
  type,
  params = {},
  scheduledAt = null,
  requiresApproval = null,
  triggeredBy = 'manual',
  userId = null,
  module = null,
}) {
  if (!type || !JOB_TYPES.includes(type)) {
    throw new BadRequestError(`Invalid job type: ${type}`, 'INVALID_JOB_TYPE');
  }

  const registry = JOB_REGISTRY[type];
  const finalRequiresApproval = requiresApproval ?? registry.defaultRequiresApproval;

  const result = await query(`
    INSERT INTO ia_jobs (
      org_id, type, title, module, sector, status, requires_approval,
      params, scheduled_at, triggered_by, created_by
    )
    VALUES ($1, $2, $3, $4, $5, 'pending', $6, $7, $8, $9, $10)
    RETURNING id, type, title, status, requires_approval, scheduled_at, created_at
  `, [
    orgId,
    type,
    registry.title,
    module,
    registry.sector,
    finalRequiresApproval,
    params,
    scheduledAt || new Date(),
    triggeredBy,
    userId,
  ]);

  return result.rows[0];
}

/**
 * Aprueba un job que está en 'pending_approval' → 'done'.
 */
export async function approveJob(orgId, jobId, userId) {
  const job = await getJob(orgId, jobId);
  if (job.status !== 'pending_approval') {
    throw new BadRequestError(`Job is not awaiting approval (status: ${job.status})`, 'INVALID_STATUS');
  }

  await query(`
    UPDATE ia_jobs
    SET status = 'done', approved_at = NOW(), approved_by = $1
    WHERE id = $2
  `, [userId, jobId]);

  await createNotificationForJob(orgId, jobId, 'done');

  return await getJob(orgId, jobId);
}

/**
 * Rechaza/cancela un job. Si está pending → cancelled. Si está
 * pending_approval → cancelled (acción del usuario).
 */
export async function cancelJob(orgId, jobId, userId, { reason = null } = {}) {
  const job = await getJob(orgId, jobId);
  if (!['pending', 'pending_approval'].includes(job.status)) {
    throw new BadRequestError(`Cannot cancel job in status '${job.status}'`, 'INVALID_STATUS');
  }

  await query(`
    UPDATE ia_jobs
    SET status = 'cancelled', completed_at = NOW(), error = $1, approved_by = $2
    WHERE id = $3
  `, [reason ? `Cancelado: ${reason}` : 'Cancelado por el usuario', userId, jobId]);

  return await getJob(orgId, jobId);
}

/**
 * Devuelve la lista de tipos de jobs disponibles, con metadata para la UI.
 */
export function listJobTypes() {
  return Object.entries(JOB_REGISTRY).map(([type, def]) => ({
    type,
    title: def.title,
    description: def.description,
    sector: def.sector,
    requiresApproval: def.defaultRequiresApproval,
  }));
}

/**
 * Stats rápidos para dashboard: cuántos jobs por status.
 */
export async function getJobStats(orgId) {
  const result = await query(`
    SELECT status, COUNT(*)::int AS n
    FROM ia_jobs
    WHERE org_id = $1
    GROUP BY status
  `, [orgId]);

  const counts = { pending: 0, running: 0, pending_approval: 0, done: 0, failed: 0, cancelled: 0 };
  for (const row of result.rows) {
    counts[row.status] = row.n;
  }
  return counts;
}
