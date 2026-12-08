// ═══════════════════════════════════════════════════════════════
//  ORG ROUTES — /orgs/*
//  GET  /:orgId           → info de la org
//  GET  /:orgId/plan      → tier, sectores habilitados y uso de seats
//  PUT  /:orgId           → actualizar settings de la org (owner/admin)
// ═══════════════════════════════════════════════════════════════
import { z } from 'zod';
import { requireAuth, requireOrgAccess, requireRole } from '../middleware/auth.js';
import { query } from '../db/pool.js';
import { NotFoundError } from '../utils/errors.js';
import { planStatus } from '../services/plan.service.js';

const updateOrgSchema = z.object({
  name: z.string().min(2).max(255).optional(),
  rfc: z.string().min(12).max(13).nullable().optional(),
  settings: z.record(z.unknown()).optional(),
});

export default async function orgRoutes(app) {
  app.addHook('preHandler', requireAuth);

  // ─── GET /orgs/:orgId ──────────────────────────────────────
  app.get('/:orgId', { preHandler: requireOrgAccess }, async (request) => {
    const { orgId } = request.params;
    const result = await query(`
      SELECT id, slug, name, rfc, plan, settings, created_at, updated_at
      FROM orgs WHERE id = $1
    `, [orgId]);

    const org = result.rows[0];
    if (!org) throw new NotFoundError('Organization not found', 'ORG_NOT_FOUND');
    return org;
  });

  // ─── GET /orgs/:orgId/plan ─────────────────────────────────
  // Tier actual, sectores habilitados y uso de seats. La UI lo usa
  // para bloquear sectores y pintar la sección Plan & Uso.
  app.get('/:orgId/plan', { preHandler: requireOrgAccess }, async (request) => {
    return await planStatus(request.params.orgId);
  });

  // ─── PUT /orgs/:orgId ──────────────────────────────────────
  app.put('/:orgId', {
    preHandler: [requireOrgAccess, requireRole('owner', 'admin')],
  }, async (request) => {
    const { orgId } = request.params;
    const body = updateOrgSchema.parse(request.body);

    const fields = [];
    const params = [orgId];
    let idx = 2;

    if (body.name !== undefined) {
      fields.push(`name = $${idx++}`);
      params.push(body.name);
    }
    if (body.rfc !== undefined) {
      fields.push(`rfc = $${idx++}`);
      params.push(body.rfc);
    }
    if (body.settings !== undefined) {
      fields.push(`settings = settings || $${idx++}::jsonb`);
      params.push(JSON.stringify(body.settings));
    }

    if (fields.length === 0) {
      const result = await query('SELECT * FROM orgs WHERE id = $1', [orgId]);
      return result.rows[0];
    }

    const result = await query(`
      UPDATE orgs SET ${fields.join(', ')}
      WHERE id = $1
      RETURNING id, slug, name, rfc, plan, settings, created_at, updated_at
    `, params);

    return result.rows[0];
  });
}
