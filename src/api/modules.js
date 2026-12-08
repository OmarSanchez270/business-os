// ═══════════════════════════════════════════════════════════════
//  MODULES API — CRUD universal sobre módulos y entries
// ═══════════════════════════════════════════════════════════════
import { api } from './client.js';
import { getCurrentOrg } from './auth.js';

function orgPrefix() {
  const org = getCurrentOrg();
  if (!org?.id) throw new Error('No active organization');
  return `/orgs/${org.id}/modules`;
}

function encode(name) {
  return encodeURIComponent(name);
}

// ───── Módulos ────────────────────────────────────────────────
export async function listModules({ sector } = {}) {
  return await api.get(orgPrefix(), { query: { sector } });
}

// ───── Entries ────────────────────────────────────────────────
export async function listEntries(moduleName, { limit = 50, offset = 0, search, ...filters } = {}) {
  return await api.get(`${orgPrefix()}/${encode(moduleName)}/entries`, {
    query: { limit, offset, search, ...filters },
  });
}

export async function createEntry(moduleName, data) {
  return await api.post(`${orgPrefix()}/${encode(moduleName)}/entries`, { data });
}

export async function getEntry(moduleName, entryId) {
  return await api.get(`${orgPrefix()}/${encode(moduleName)}/entries/${entryId}`);
}

export async function updateEntry(moduleName, entryId, data, { replace = false } = {}) {
  return await api.put(`${orgPrefix()}/${encode(moduleName)}/entries/${entryId}`, { data, replace });
}

export async function deleteEntry(moduleName, entryId) {
  return await api.delete(`${orgPrefix()}/${encode(moduleName)}/entries/${entryId}`);
}

// ───── Bulk Operations ───────────────────────────────────────

export async function bulkCreateEntries(moduleName, items) {
  return await api.post(`${orgPrefix()}/${encode(moduleName)}/entries/bulk`, { items });
}

export async function bulkUpdateEntries(moduleName, entryIds, data) {
  return await api.put(`${orgPrefix()}/${encode(moduleName)}/entries/bulk`, { entryIds, data });
}

export async function bulkDeleteEntries(moduleName, entryIds) {
  return await api.delete(`${orgPrefix()}/${encode(moduleName)}/entries/bulk`, { body: { entryIds } });
}

// ───── KPIs ───────────────────────────────────────────────────
export async function getKpis(moduleName, { period = 'current' } = {}) {
  return await api.get(`${orgPrefix()}/${encode(moduleName)}/kpis`, { query: { period } });
}

export async function setKpis(moduleName, values, { period = 'current' } = {}) {
  return await api.put(`${orgPrefix()}/${encode(moduleName)}/kpis`, { values, period });
}
