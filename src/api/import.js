// ═══════════════════════════════════════════════════════════════
//  IMPORT API — Upload de archivos para importación server-side
// ═══════════════════════════════════════════════════════════════
import { getCurrentOrg } from './auth.js';

const API_BASE = import.meta.env?.VITE_API_BASE_URL ?? '';

function getToken() {
  return localStorage.getItem('bizos_access_token');
}

function orgPrefix() {
  const org = getCurrentOrg();
  if (!org?.id) throw new Error('No active organization');
  return `/orgs/${org.id}/import`;
}

/**
 * Sube un archivo XLSX/CSV para importar entries a un módulo.
 *
 * @param {File}   file       - File object del input
 * @param {string} moduleName - nombre del módulo destino
 * @param {object} [opts]
 * @param {string} [opts.sheetName] - hoja específica en Excel
 * @returns {{ jobId, imported, failed, errors }}
 */
export async function uploadImport(file, moduleName, { sheetName } = {}) {
  const org = getCurrentOrg();
  if (!org?.id) throw new Error('No active organization');

  const formData = new FormData();
  formData.append('file', file);
  formData.append('module', moduleName);
  if (sheetName) formData.append('sheetName', sheetName);

  const response = await fetch(`${API_BASE}/orgs/${org.id}/import`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${getToken()}`,
      // NO 'Content-Type' — lo pone FormData automáticamente con boundary
    },
    body: formData,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error?.message || `Import failed: HTTP ${response.status}`);
  }

  return await response.json();
}

/**
 * Lista import jobs recientes.
 */
export async function listImportJobs({ limit = 20, offset = 0 } = {}) {
  const { api } = await import('./client.js');
  return await api.get(orgPrefix(), { query: { limit, offset } });
}

/**
 * Detalle de un import job.
 */
export async function getImportJob(jobId) {
  const { api } = await import('./client.js');
  return await api.get(`${orgPrefix()}/${jobId}`);
}
