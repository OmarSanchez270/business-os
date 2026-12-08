// ═══════════════════════════════════════════════════════════════
//  EXPORT ROUTES — /orgs/:orgId/export
//
//  GET /excel  → descarga XLSX
//  GET /pdf    → descarga PDF
//
//  Query params (opcionales):
//    sector     = 'conta' | 'gestion' | 'mkt' | 'web' | 'legal'
//    modules    = 'Resumen Ejecutivo,Balance General' (CSV)
// ═══════════════════════════════════════════════════════════════
import { requireAuth, requireOrgAccess } from '../middleware/auth.js';
import * as exportService from '../services/export.service.js';

export default async function exportRoutes(app) {
  app.addHook('preHandler', requireAuth);
  app.addHook('preHandler', requireOrgAccess);

  // ─── GET /orgs/:orgId/export/excel ─────────────────────────
  app.get('/excel', async (request, reply) => {
    const { orgId } = request.params;
    const { sector, modules: modulesCsv } = request.query;

    const options = {};
    if (sector) options.sector = sector;
    if (modulesCsv) options.moduleNames = modulesCsv.split(',').map((s) => s.trim());

    const buffer = await exportService.generateExcel(orgId, options);

    const filename = `bizos_${sector || 'all'}_${new Date().toISOString().slice(0, 10)}.xlsx`;

    return reply
      .header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
      .header('Content-Disposition', `attachment; filename="${filename}"`)
      .header('Content-Length', buffer.length)
      .send(buffer);
  });

  // ─── GET /orgs/:orgId/export/pdf ───────────────────────────
  app.get('/pdf', async (request, reply) => {
    const { orgId } = request.params;
    const { sector, modules: modulesCsv } = request.query;

    const options = {};
    if (sector) options.sector = sector;
    if (modulesCsv) options.moduleNames = modulesCsv.split(',').map((s) => s.trim());

    const buffer = await exportService.generatePDF(orgId, options);

    const filename = `bizos_${sector || 'all'}_${new Date().toISOString().slice(0, 10)}.pdf`;

    return reply
      .header('Content-Type', 'application/pdf')
      .header('Content-Disposition', `attachment; filename="${filename}"`)
      .header('Content-Length', buffer.length)
      .send(buffer);
  });
}
