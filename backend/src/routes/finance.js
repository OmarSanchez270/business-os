// ═══════════════════════════════════════════════════════════════
//  FINANCE ROUTES — /orgs/:orgId/finance/*
//
//  POST /calculate    → corre las fórmulas y persiste los KPIs
//  POST /preview      → corre las fórmulas SIN persistir (dry-run)
//
//  Body esperado:
//    {
//      inputs: {
//        ingresos, cogs, opex, impuestos, intereses, capex,
//        cxc, activoCirculante, pasivoCirculante,
//        activos, pasivos, capitalContable,
//        flujoOperativo, flujoInversion, flujoFinanciero
//      },
//      period?: 'current'   // default
//    }
//
//  Respuesta:
//    {
//      inputs:     { ...los originales },
//      numbers:    { ...valores numéricos crudos derivados },
//      computed:   { ctIngresos, ctEbitda, ctMargenEbitda, ... }, // formato display
//      savedTo:    [ { module, ok, written? } ]   // null si fue preview
//      calculatedAt
//    }
// ═══════════════════════════════════════════════════════════════
import { z } from 'zod';
import { requireAuth, requireOrgAccess } from '../middleware/auth.js';
import * as financeService from '../services/finance.service.js';
import { assertSectorAllowed } from '../services/plan.service.js';

const calculateSchema = z.object({
  inputs: z.record(z.unknown()).default({}),
  period: z.string().optional(),
});

export default async function financeRoutes(app) {
  app.addHook('preHandler', requireAuth);
  app.addHook('preHandler', requireOrgAccess);
  // Todo /finance escribe/lee KPIs de Contabilidad → requiere 'conta' en el plan
  app.addHook('preHandler', async (request) => {
    await assertSectorAllowed(request.params.orgId, 'conta');
  });

  // ─── POST /orgs/:orgId/finance/calculate ───────────────────
  // Calcula y persiste a kpi_snapshots.
  app.post('/calculate', async (request) => {
    const { orgId } = request.params;
    const body = calculateSchema.parse(request.body || {});
    return await financeService.calculate(orgId, {
      inputs: body.inputs,
      persist: true,
      period: body.period || 'current',
      userId: request.auth.userId,
    });
  });

  // ─── POST /orgs/:orgId/finance/preview ─────────────────────
  // Calcula sin persistir — útil para "ver el resultado antes de guardar".
  app.post('/preview', async (request) => {
    const { orgId } = request.params;
    const body = calculateSchema.parse(request.body || {});
    return await financeService.calculate(orgId, {
      inputs: body.inputs,
      persist: false,
      period: body.period || 'current',
      userId: request.auth.userId,
    });
  });
}
