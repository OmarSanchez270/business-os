// ═══════════════════════════════════════════════════════════════
//  MODULE ROUTES — /orgs/:orgId/modules/*
//  CRUD universal sobre cualquier módulo (gracias a JSONB).
//
//  GET    /                        → lista módulos del sector activo
//  GET    /:module/entries         → lista entries paginado
//  POST   /:module/entries         → crea entry
//  GET    /:module/entries/:id     → detalle
//  PUT    /:module/entries/:id     → actualiza (merge por default)
//  DELETE /:module/entries/:id     → soft delete
//  GET    /:module/kpis            → snapshot KPIs
//  PUT    /:module/kpis            → upsert KPIs
// ═══════════════════════════════════════════════════════════════
import { z } from 'zod';
import { requireAuth, requireOrgAccess } from '../middleware/auth.js';
import * as moduleService from '../services/module.service.js';

const entryCreateSchema = z.object({
  data: z.record(z.unknown()),
});

const entryUpdateSchema = z.object({
  data: z.record(z.unknown()),
  replace: z.boolean().optional(),
});

const kpiUpdateSchema = z.object({
  values: z.record(z.unknown()),
  period: z.string().optional(),
});

export default async function moduleRoutes(app) {
  // Todas las rutas requieren auth + acceso a la org
  app.addHook('preHandler', requireAuth);
  app.addHook('preHandler', requireOrgAccess);

  // ─── GET /orgs/:orgId/modules ──────────────────────────────
  app.get('/', async (request) => {
    const { orgId } = request.params;
    const { sector } = request.query;
    const modules = await moduleService.listModules(orgId, { sector });
    return { modules };
  });

  // ─── GET /orgs/:orgId/modules/:module/entries ──────────────
  app.get('/:module/entries', async (request) => {
    const { orgId, module: moduleParam } = request.params;
    const { limit = '50', offset = '0', search, ...filters } = request.query;
    return await moduleService.listEntries(orgId, decodeURIComponent(moduleParam), {
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10),
      search,
      filters,
    });
  });

  // ─── POST /orgs/:orgId/modules/:module/entries ─────────────
  app.post('/:module/entries', async (request, reply) => {
    const { orgId, module: moduleParam } = request.params;
    const body = entryCreateSchema.parse(request.body);
    const entry = await moduleService.createEntry(orgId, decodeURIComponent(moduleParam), {
      data: body.data,
      userId: request.auth.userId,
    });
    return reply.status(201).send(entry);
  });

  // ─── GET /orgs/:orgId/modules/:module/entries/:id ──────────
  app.get('/:module/entries/:entryId', async (request) => {
    const { orgId, entryId } = request.params;
    const entry = await moduleService.getEntry(orgId, entryId);
    return entry;
  });

  // ─── PUT /orgs/:orgId/modules/:module/entries/:id ──────────
  app.put('/:module/entries/:entryId', async (request) => {
    const { orgId, entryId } = request.params;
    const body = entryUpdateSchema.parse(request.body);
    const entry = await moduleService.updateEntry(orgId, entryId, {
      data: body.data,
      replace: body.replace,
      userId: request.auth.userId,
    });
    return entry;
  });

  // ─── DELETE /orgs/:orgId/modules/:module/entries/:id ───────
  app.delete('/:module/entries/:entryId', async (request, reply) => {
    const { orgId, entryId } = request.params;
    await moduleService.deleteEntry(orgId, entryId, { userId: request.auth.userId });
    return reply.status(204).send();
  });

  // ─── POST /orgs/:orgId/modules/:module/entries/bulk ─────────
  // Bulk create: crea múltiples entries en una transacción.
  app.post('/:module/entries/bulk', async (request, reply) => {
    const { orgId, module: moduleParam } = request.params;
    const body = z.object({
      items: z.array(z.object({ data: z.record(z.unknown()) })).min(1).max(500),
    }).parse(request.body);
    const result = await moduleService.bulkCreateEntries(orgId, decodeURIComponent(moduleParam), {
      items: body.items,
      userId: request.auth.userId,
    });
    return reply.status(201).send(result);
  });

  // ─── PUT /orgs/:orgId/modules/:module/entries/bulk ─────────
  // Bulk update: aplica un patch a múltiples entries.
  app.put('/:module/entries/bulk', async (request) => {
    const { orgId } = request.params;
    const body = z.object({
      entryIds: z.array(z.string().uuid()).min(1).max(500),
      data: z.record(z.unknown()),
    }).parse(request.body);
    return await moduleService.bulkUpdateEntries(orgId, body.entryIds, {
      data: body.data,
      userId: request.auth.userId,
    });
  });

  // ─── DELETE /orgs/:orgId/modules/:module/entries/bulk ──────
  // Bulk delete: soft-delete de múltiples entries.
  app.delete('/:module/entries/bulk', async (request, reply) => {
    const { orgId } = request.params;
    const body = z.object({
      entryIds: z.array(z.string().uuid()).min(1).max(500),
    }).parse(request.body);
    const result = await moduleService.bulkDeleteEntries(orgId, body.entryIds, {
      userId: request.auth.userId,
    });
    return reply.status(200).send(result);
  });

  // ─── GET /orgs/:orgId/modules/:module/kpis ─────────────────
  app.get('/:module/kpis', async (request) => {
    const { orgId, module: moduleParam } = request.params;
    const { period = 'current' } = request.query;
    return await moduleService.getKpis(orgId, decodeURIComponent(moduleParam), period);
  });

  // ─── PUT /orgs/:orgId/modules/:module/kpis ─────────────────
  app.put('/:module/kpis', async (request) => {
    const { orgId, module: moduleParam } = request.params;
    const body = kpiUpdateSchema.parse(request.body);
    return await moduleService.setKpis(orgId, decodeURIComponent(moduleParam), {
      values: body.values,
      period: body.period,
      userId: request.auth.userId,
    });
  });
}
