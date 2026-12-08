// ═══════════════════════════════════════════════════════════════
//  INTELLIGENCE ROUTES — /orgs/:orgId/intelligence/*
//
//  GET /analyze?sector=all|conta|gestion|mkt
//      Corre las reglas heurísticas y devuelve insights agrupados.
//
//  Respuesta:
//    {
//      sector: 'all',
//      insights: [
//        { id, sector, module, severity, title, message, action, metric }
//      ],
//      counts: { critical, warning, info, positive },
//      analyzedAt
//    }
// ═══════════════════════════════════════════════════════════════
import { z } from 'zod';
import { requireAuth, requireOrgAccess } from '../middleware/auth.js';
import * as intelligenceService from '../services/intelligence.service.js';
import { allowedSectors, assertSectorAllowed } from '../services/plan.service.js';

const querySchema = z.object({
  sector: z.enum(['all', 'conta', 'gestion', 'mkt']).optional(),
});

export default async function intelligenceRoutes(app) {
  app.addHook('preHandler', requireAuth);
  app.addHook('preHandler', requireOrgAccess);

  // GET por simplicidad — el análisis es idempotente y no muta nada
  app.get('/analyze', async (request) => {
    const { orgId } = request.params;
    const q = querySchema.parse(request.query || {});
    const sector = q.sector || 'all';

    if (sector === 'all') {
      // Analiza solo los sectores del plan (los demás ni se leen)
      const plan = await allowedSectors(orgId);
      return await intelligenceService.analyze(orgId, { sectors: plan });
    }

    await assertSectorAllowed(orgId, sector);
    return await intelligenceService.analyze(orgId, { sector });
  });
}
