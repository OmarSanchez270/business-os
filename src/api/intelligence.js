// ═══════════════════════════════════════════════════════════════
//  INTELLIGENCE API — Insights y alertas automáticas por sector
// ═══════════════════════════════════════════════════════════════
import { api } from './client.js';
import { getCurrentOrg } from './auth.js';

function orgPrefix() {
  const org = getCurrentOrg();
  if (!org?.id) throw new Error('No active organization');
  return `/orgs/${org.id}/intelligence`;
}

/**
 * Analiza el sector indicado (o todos) y devuelve insights.
 *
 * @param {object} options
 * @param {'all'|'conta'|'gestion'|'mkt'} options.sector - default 'all'
 *
 * @returns {{
 *   sector: string,
 *   insights: Array<{
 *     id, sector, module, severity, title, message, action, metric
 *   }>,
 *   counts: { critical, warning, info, positive },
 *   analyzedAt: string
 * }}
 */
export async function analyze({ sector = 'all' } = {}) {
  return await api.get(`${orgPrefix()}/analyze`, { query: { sector } });
}
