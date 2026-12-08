// ═══════════════════════════════════════════════════════════════
//  JOB RUNNER — Loop in-process que ejecuta jobs pendientes
//
//  Funciona así:
//    1. Cada N segundos, busca el próximo job 'pending' cuyo
//       scheduled_at ya llegó.
//    2. Lo marca 'running', llama al handler correspondiente.
//    3. Según el resultado: 'done' | 'pending_approval' | 'failed'.
//
//  Es un poller simple — no usa Redis Queue ni workers separados.
//  Suficiente para MVP single-instance. Si en el futuro hay varios
//  procesos backend, hay que agregar SELECT FOR UPDATE SKIP LOCKED.
// ═══════════════════════════════════════════════════════════════
import { query, transaction } from '../../db/pool.js';
import { JOB_REGISTRY } from './handlers.js';
import { createNotificationForJob } from './notifications.js';
import { emit } from '../sse.js';

const POLL_INTERVAL_MS = 5000;     // Revisa cada 5s
const MAX_CONCURRENT_JOBS = 2;     // No más de 2 jobs corriendo a la vez

let runnerStarted = false;
let activeJobs = 0;
let pollTimer = null;

/**
 * Toma el siguiente job pendiente listo para correr.
 * Usa SELECT FOR UPDATE SKIP LOCKED para que dos llamadas
 * simultáneas no agarren el mismo job.
 */
async function claimNextJob() {
  return await transaction(async (client) => {
    const result = await client.query(`
      SELECT id, type, params, org_id, requires_approval
      FROM ia_jobs
      WHERE status = 'pending' AND scheduled_at <= NOW()
      ORDER BY scheduled_at ASC
      LIMIT 1
      FOR UPDATE SKIP LOCKED
    `);

    if (result.rowCount === 0) return null;

    const job = result.rows[0];
    await client.query(`
      UPDATE ia_jobs
      SET status = 'running', started_at = NOW()
      WHERE id = $1
    `, [job.id]);

    return job;
  });
}

/**
 * Ejecuta un job ya marcado como 'running'.
 * Maneja success / pending_approval / failure.
 */
async function executeJob(job) {
  const registry = JOB_REGISTRY[job.type];
  if (!registry) {
    await markFailed(job.id, `Unknown job type: ${job.type}`);
    return;
  }

  try {
    const out = await registry.handler(job.org_id, job.params || {});

    // Decidir status final:
    // - Si el handler devuelve requiresApproval=true (o el job lo pide), → pending_approval
    // - Si no, → done
    const needsApproval = out.requiresApproval === true || job.requires_approval === true;
    const finalStatus = needsApproval ? 'pending_approval' : 'done';

    await query(`
      UPDATE ia_jobs
      SET status = $1,
          result = $2,
          impact = $3,
          confidence = $4,
          completed_at = NOW(),
          requires_approval = $5
      WHERE id = $6
    `, [finalStatus, out.result || null, out.impact || null, out.confidence || null, needsApproval, job.id]);

    // Notificación al terminar (siempre, incluso si está pending_approval)
    await createNotificationForJob(job.org_id, job.id, finalStatus);

    // Push SSE a clientes conectados
    emit(job.org_id, 'job:updated', {
      id: job.id, type: job.type, status: finalStatus,
      impact: out.impact || null, completedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error(`[runner] Job ${job.id} (${job.type}) failed:`, err.message);
    await markFailed(job.id, err.message);
    await createNotificationForJob(job.org_id, job.id, 'failed');

    // Push SSE
    emit(job.org_id, 'job:updated', {
      id: job.id, type: job.type, status: 'failed',
      error: err.message, completedAt: new Date().toISOString(),
    });
  }
}

async function markFailed(jobId, errorMessage) {
  await query(`
    UPDATE ia_jobs
    SET status = 'failed', error = $1, completed_at = NOW()
    WHERE id = $2
  `, [errorMessage, jobId]);
}

/**
 * Una iteración del runner: intenta tomar y ejecutar un job
 * (siempre que no estemos al máximo de concurrencia).
 */
async function tick() {
  if (activeJobs >= MAX_CONCURRENT_JOBS) return;

  let job;
  try {
    job = await claimNextJob();
  } catch (err) {
    console.error('[runner] claim failed:', err.message);
    return;
  }

  if (!job) return; // nada pendiente

  activeJobs++;
  // Ejecuta sin bloquear el siguiente tick
  executeJob(job)
    .catch((err) => console.error('[runner] execute crashed:', err))
    .finally(() => { activeJobs--; });
}

/**
 * Inicia el loop. Idempotente: llamarla múltiples veces no
 * arranca varios timers.
 */
export function startRunner(logger = console) {
  if (runnerStarted) return;
  runnerStarted = true;

  logger.info({ msg: '[jobs] Runner started', pollMs: POLL_INTERVAL_MS, maxConcurrent: MAX_CONCURRENT_JOBS });

  // Tick inmediato + interval
  tick();
  pollTimer = setInterval(() => {
    tick();
  }, POLL_INTERVAL_MS);
}

/**
 * Detiene el loop (útil en tests / shutdown).
 */
export function stopRunner() {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
  runnerStarted = false;
}

/**
 * Ejecuta un job inmediatamente (síncrono). Útil para testing
 * y para "Ejecutar ahora" desde la UI.
 */
export async function runJobNow(jobId) {
  const result = await query('SELECT id, type, params, org_id, requires_approval FROM ia_jobs WHERE id = $1', [jobId]);
  if (result.rowCount === 0) throw new Error('Job not found');
  const job = result.rows[0];

  await query(`UPDATE ia_jobs SET status = 'running', started_at = NOW() WHERE id = $1`, [jobId]);
  await executeJob(job);
}
