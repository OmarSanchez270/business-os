// ═══════════════════════════════════════════════════════════════
//  JOBS ROUTES — /orgs/:orgId/jobs/*
//
//  GET    /              → lista jobs (filtros: status, type, limit, offset)
//  GET    /stats         → conteos por status
//  GET    /types         → tipos disponibles (con metadata para UI)
//  POST   /              → crea un job nuevo
//  GET    /:id           → detalle
//  POST   /:id/approve   → aprueba (solo pending_approval)
//  POST   /:id/cancel    → cancela (pending o pending_approval)
//  POST   /:id/run-now   → fuerza ejecución inmediata (sin esperar runner)
// ═══════════════════════════════════════════════════════════════
import { z } from 'zod';
import { requireAuth, requireOrgAccess } from '../middleware/auth.js';
import * as jobsService from '../services/jobs/index.js';
import { runJobNow } from '../services/jobs/runner.js';
import { JOB_TYPES } from '../services/jobs/handlers.js';

const createJobSchema = z.object({
  type: z.enum(JOB_TYPES),
  params: z.record(z.unknown()).optional(),
  scheduledAt: z.string().datetime().optional(),
  requiresApproval: z.boolean().optional(),
  module: z.string().optional(),
});

const cancelSchema = z.object({
  reason: z.string().max(500).optional(),
});

export default async function jobRoutes(app) {
  app.addHook('preHandler', requireAuth);
  app.addHook('preHandler', requireOrgAccess);

  // ─── GET /orgs/:orgId/jobs ─────────────────────────────────
  app.get('/', async (request) => {
    const { orgId } = request.params;
    const { status, type, limit = '50', offset = '0' } = request.query;

    return await jobsService.listJobs(orgId, {
      status: status ? status.split(',') : null,
      type: type || null,
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10),
    });
  });

  // ─── GET /orgs/:orgId/jobs/stats ───────────────────────────
  app.get('/stats', async (request) => {
    const { orgId } = request.params;
    return { counts: await jobsService.getJobStats(orgId) };
  });

  // ─── GET /orgs/:orgId/jobs/types ───────────────────────────
  app.get('/types', async () => {
    return { types: jobsService.listJobTypes() };
  });

  // ─── POST /orgs/:orgId/jobs ────────────────────────────────
  app.post('/', async (request, reply) => {
    const { orgId } = request.params;
    const body = createJobSchema.parse(request.body || {});

    const job = await jobsService.createJob(orgId, {
      type: body.type,
      params: body.params || {},
      scheduledAt: body.scheduledAt || null,
      requiresApproval: body.requiresApproval,
      module: body.module || null,
      triggeredBy: 'manual',
      userId: request.auth.userId,
    });

    return reply.status(201).send(job);
  });

  // ─── GET /orgs/:orgId/jobs/:jobId ──────────────────────────
  app.get('/:jobId', async (request) => {
    const { orgId, jobId } = request.params;
    return await jobsService.getJob(orgId, jobId);
  });

  // ─── POST /orgs/:orgId/jobs/:jobId/approve ─────────────────
  app.post('/:jobId/approve', async (request) => {
    const { orgId, jobId } = request.params;
    return await jobsService.approveJob(orgId, jobId, request.auth.userId);
  });

  // ─── POST /orgs/:orgId/jobs/:jobId/cancel ──────────────────
  app.post('/:jobId/cancel', async (request) => {
    const { orgId, jobId } = request.params;
    const body = cancelSchema.parse(request.body || {});
    return await jobsService.cancelJob(orgId, jobId, request.auth.userId, { reason: body.reason });
  });

  // ─── POST /orgs/:orgId/jobs/:jobId/run-now ─────────────────
  // Fuerza la ejecución inmediata. Útil para "Ejecutar ahora" en UI.
  app.post('/:jobId/run-now', async (request, reply) => {
    const { orgId, jobId } = request.params;
    // Verificar que el job pertenece a la org (getJob lanza 404)
    const job = await jobsService.getJob(orgId, jobId);
    if (job.status !== 'pending') {
      return reply.status(400).send({
        error: { code: 'INVALID_STATUS', message: `Job is in '${job.status}', not 'pending'` },
      });
    }
    // Corre en background — no bloqueamos la respuesta
    runJobNow(jobId).catch((err) => request.log.error({ err, jobId }, 'run-now failed'));
    return reply.status(202).send({ id: jobId, status: 'running' });
  });
}
