// ═══════════════════════════════════════════════════════════════
//  EXPORT API — Descarga de archivos Excel y PDF
// ═══════════════════════════════════════════════════════════════
import { getCurrentOrg } from './auth.js';

const API_BASE = import.meta.env?.VITE_API_BASE_URL ?? '';

function getToken() {
  return localStorage.getItem('bizos_access_token');
}

/**
 * Descarga un archivo del backend y dispara la descarga del navegador.
 *
 * @param {'excel'|'pdf'} format
 * @param {object} [opts]
 * @param {string} [opts.sector]
 * @param {string[]} [opts.modules]
 */
export async function downloadExport(format, { sector, modules } = {}) {
  const org = getCurrentOrg();
  if (!org?.id) throw new Error('No active organization');

  const params = new URLSearchParams();
  if (sector) params.set('sector', sector);
  if (modules?.length) params.set('modules', modules.join(','));

  const qs = params.toString();
  const url = `${API_BASE}/orgs/${org.id}/export/${format}${qs ? `?${qs}` : ''}`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error?.message || `Export failed: HTTP ${response.status}`);
  }

  // Crear blob y disparar descarga
  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);

  const disposition = response.headers.get('Content-Disposition') || '';
  const filenameMatch = disposition.match(/filename="?([^"]+)"?/);
  const filename = filenameMatch?.[1] || `bizos_export.${format === 'excel' ? 'xlsx' : 'pdf'}`;

  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(blobUrl);

  return { filename };
}

export async function downloadExcel(options) {
  return downloadExport('excel', options);
}

export async function downloadPDF(options) {
  return downloadExport('pdf', options);
}
