// ═══════════════════════════════════════════════════════════════
//  JOB NOTIFICATIONS — Crea entries en tabla notifications cuando
//  un job termina (done / pending_approval / failed).
//
//  La notificación va para todos los usuarios de la org (user_id NULL).
// ═══════════════════════════════════════════════════════════════
import { query } from '../../db/pool.js';
import { JOB_REGISTRY } from './handlers.js';
import { emit } from '../sse.js';

const STATUS_MESSAGES = {
  done: { type: 'ai_insight', emoji: '✅', label: 'completado' },
  pending_approval: { type: 'task', emoji: '⏳', label: 'requiere tu aprobación' },
  failed: { type: 'alert', emoji: '⚠️', label: 'falló' },
};

/**
 * Crea una notificación a partir de un job.
 * Idempotente: si la notificación ya existe (por job_id en metadata),
 * no la duplica.
 */
export async function createNotificationForJob(orgId, jobId, finalStatus) {
  const status = STATUS_MESSAGES[finalStatus];
  if (!status) return; // no notificar 'pending' o 'running'

  // Cargar el job para construir el mensaje
  const result = await query(`
    SELECT type, title, impact, error, sector, module
    FROM ia_jobs WHERE id = $1
  `, [jobId]);

  if (result.rowCount === 0) return;
  const job = result.rows[0];
  const registry = JOB_REGISTRY[job.type];

  const title = `${status.emoji} ${registry?.title || job.title} ${status.label}`;
  const body = finalStatus === 'failed'
    ? `Error: ${job.error || 'Desconocido'}`
    : (job.impact || 'Sin detalles adicionales');

  // Verificar idempotencia
  const existing = await query(`
    SELECT id FROM notifications
    WHERE org_id = $1 AND metadata->>'jobId' = $2
    LIMIT 1
  `, [orgId, jobId]);

  if (existing.rowCount > 0) return;

  const insertResult = await query(`
    INSERT INTO notifications (org_id, user_id, type, title, body, sector, metadata)
    VALUES ($1, NULL, $2, $3, $4, $5, $6)
    RETURNING id, type, title, body, sector, metadata, created_at
  `, [
    orgId,
    status.type,
    title,
    body,
    job.sector || null,
    { jobId, jobType: job.type, finalStatus },
  ]);

  // Push SSE — notificación nueva para toda la org
  if (insertResult.rowCount > 0) {
    emit(orgId, 'notification', insertResult.rows[0]);
  }
}
