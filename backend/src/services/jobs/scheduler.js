// ═══════════════════════════════════════════════════════════════
//  SCHEDULER — Cron simulado in-process
//
//  Cada minuto revisa si toca crear algún job recurrente.
//  Para cada definición:
//    - Verifica si ya hay un job de ese tipo creado hoy/esta semana
//    - Si no, crea uno nuevo programado para "ahora"
//
//  Las definiciones son simples: { type, frequency, hour, dayOfWeek? }
//  - frequency: 'daily' | 'weekly'
//  - hour: hora local del servidor (0-23)
//  - dayOfWeek: 0=domingo, 1=lunes, ... (solo weekly)
//
//  No usa cron strings ni librería externa. KISS.
// ═══════════════════════════════════════════════════════════════
import { query } from '../../db/pool.js';
import { createJob } from './index.js';

const POLL_INTERVAL_MS = 60_000; // 1 min

let timer = null;
let started = false;

/**
 * Definiciones de jobs recurrentes.
 * Aplican a TODAS las orgs activas.
 */
const SCHEDULE = [
  // Diario 8:00 AM — recompute KPIs
  { type: 'recompute_finance', frequency: 'daily', hour: 8 },
  // Diario 8:05 AM — análisis de inteligencia
  { type: 'run_intelligence', frequency: 'daily', hour: 8, minute: 5 },
  // Diario 8:10 AM — health snapshot
  { type: 'health_snapshot', frequency: 'daily', hour: 8, minute: 10 },
  // Diario 8:15 AM — anomalías (después del snapshot)
  { type: 'detect_anomalies', frequency: 'daily', hour: 8, minute: 15 },
  // Lunes 9:00 AM — reporte semanal
  { type: 'generate_report', frequency: 'weekly', hour: 9, dayOfWeek: 1 },
];

/**
 * Verifica si ya existe un job de este tipo en la ventana relevante.
 * Daily: en las últimas 24h
 * Weekly: en los últimos 7 días
 */
async function alreadyScheduled(orgId, type, frequency) {
  const interval = frequency === 'weekly' ? '7 days' : '24 hours';
  const result = await query(`
    SELECT id FROM ia_jobs
    WHERE org_id = $1 AND type = $2 AND triggered_by = 'cron'
      AND created_at > NOW() - INTERVAL '${interval}'
    LIMIT 1
  `, [orgId, type]);
  return result.rowCount > 0;
}

/**
 * Lista todas las orgs activas (las que tienen al menos un módulo activo).
 */
async function listActiveOrgs() {
  const result = await query(`
    SELECT DISTINCT o.id
    FROM orgs o
    INNER JOIN modules m ON m.org_id = o.id
    WHERE m.is_active = TRUE
  `);
  return result.rows.map((r) => r.id);
}

/**
 * Determina si una definición debe disparar AHORA según hora actual.
 */
function shouldFireNow(def, now = new Date()) {
  const h = now.getHours();
  const m = now.getMinutes();
  const dow = now.getDay();

  if (def.frequency === 'weekly') {
    if (def.dayOfWeek != null && dow !== def.dayOfWeek) return false;
  }
  if (def.hour != null && h !== def.hour) return false;

  // Tolerancia de 1 min en el minuto target (ya que el poll es cada 60s)
  const targetMin = def.minute || 0;
  return Math.abs(m - targetMin) <= 1;
}

async function tick(logger) {
  try {
    const now = new Date();
    const dueDefs = SCHEDULE.filter((def) => shouldFireNow(def, now));
    if (dueDefs.length === 0) return;

    const orgs = await listActiveOrgs();
    if (orgs.length === 0) return;

    for (const def of dueDefs) {
      for (const orgId of orgs) {
        const exists = await alreadyScheduled(orgId, def.type, def.frequency);
        if (exists) continue;

        try {
          const job = await createJob(orgId, {
            type: def.type,
            params: {},
            triggeredBy: 'cron',
          });
          logger?.info?.({ msg: '[scheduler] Created cron job', orgId, type: def.type, jobId: job.id });
        } catch (err) {
          logger?.error?.({ msg: '[scheduler] Failed to create job', orgId, type: def.type, err: err.message });
        }
      }
    }
  } catch (err) {
    logger?.error?.({ msg: '[scheduler] tick failed', err: err.message });
  }
}

/**
 * Arranca el scheduler. Idempotente.
 */
export function startScheduler(logger = console) {
  if (started) return;
  started = true;

  logger.info({ msg: '[scheduler] Started', pollMs: POLL_INTERVAL_MS, definitions: SCHEDULE.length });

  // Primer tick inmediato (por si el server arrancó justo en una hora target)
  tick(logger);
  timer = setInterval(() => tick(logger), POLL_INTERVAL_MS);
}

export function stopScheduler() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  started = false;
}

export const SCHEDULER_DEFINITIONS = SCHEDULE;
