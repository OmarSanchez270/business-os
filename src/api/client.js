// ═══════════════════════════════════════════════════════════════
//  API CLIENT — Wrapper sobre fetch con auth y refresh automático
//  - Inyecta Bearer token en cada request
//  - Si recibe 401 con TOKEN_EXPIRED, intenta refresh y retry
//  - Si el refresh falla → emite evento 'auth:expired' → logout
// ═══════════════════════════════════════════════════════════════

// En dev con proxy de Vite: usar '' (same-origin, el proxy lo redirige).
// En producción o si se define VITE_API_BASE_URL: usar esa URL.
const API_BASE = import.meta.env?.VITE_API_BASE_URL ?? '';

const STORAGE_KEYS = {
  accessToken: 'bizos_access_token',
  refreshToken: 'bizos_refresh_token',
  user: 'bizos_user',
  org: 'bizos_org',
};

// ───── Token storage ──────────────────────────────────────────
export const tokenStore = {
  getAccess: () => localStorage.getItem(STORAGE_KEYS.accessToken),
  getRefresh: () => localStorage.getItem(STORAGE_KEYS.refreshToken),
  getUser: () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.user) || 'null'); }
    catch { return null; }
  },
  getOrg: () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.org) || 'null'); }
    catch { return null; }
  },
  set: ({ accessToken, refreshToken, user, org }) => {
    if (accessToken) localStorage.setItem(STORAGE_KEYS.accessToken, accessToken);
    if (refreshToken) localStorage.setItem(STORAGE_KEYS.refreshToken, refreshToken);
    if (user) localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    if (org) localStorage.setItem(STORAGE_KEYS.org, JSON.stringify(org));
  },
  setAccess: (token) => {
    if (token) localStorage.setItem(STORAGE_KEYS.accessToken, token);
  },
  clear: () => {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
  },
};

// ───── Custom error ───────────────────────────────────────────
export class ApiError extends Error {
  constructor(message, { status, code, issues } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.issues = issues;
  }
}

// ───── Refresh state (single-flight) ──────────────────────────
// Evita múltiples requests en paralelo disparando refresh duplicados
let refreshPromise = null;

async function doRefresh() {
  const refreshToken = tokenStore.getRefresh();
  if (!refreshToken) throw new ApiError('No refresh token', { status: 401, code: 'NO_REFRESH' });

  const response = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new ApiError(data.error?.message || 'Refresh failed', {
      status: response.status,
      code: data.error?.code,
    });
  }

  const data = await response.json();
  tokenStore.setAccess(data.accessToken);
  return data.accessToken;
}

function refreshOnce() {
  if (!refreshPromise) {
    refreshPromise = doRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

// ───── Core request function ─────────────────────────────────
/**
 * Hace una request al API con auth automático y retry en 401.
 *
 * @param {string} path - Path empezando con / (ej: '/auth/me')
 * @param {object} options - { method, body, query, headers, skipAuth }
 */
export async function apiRequest(path, {
  method = 'GET',
  body = null,
  query = null,
  headers = {},
  skipAuth = false,
} = {}) {
  let url = `${API_BASE}${path}`;

  if (query && typeof query === 'object') {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null) qs.append(k, String(v));
    }
    const qstr = qs.toString();
    if (qstr) url += `?${qstr}`;
  }

  const baseHeaders = { 'Content-Type': 'application/json', ...headers };
  if (!skipAuth) {
    const token = tokenStore.getAccess();
    if (token) baseHeaders['Authorization'] = `Bearer ${token}`;
  }

  const fetchOptions = {
    method,
    headers: baseHeaders,
  };

  if (body !== null && body !== undefined && method !== 'GET' && method !== 'HEAD') {
    fetchOptions.body = JSON.stringify(body);
  }

  let response = await fetch(url, fetchOptions);

  // Auto-refresh on expired token.
  // TOKEN_EXPIRED → intentar refresh y reintentar.
  // INVALID_TOKEN / NO_TOKEN → el access token no sirve (p.ej. tras rotar
  //   los JWT secrets). Intentamos refresh; si también falla, se hace
  //   logout limpio en vez de dejar al usuario atorado con "Invalid token".
  if (response.status === 401 && !skipAuth) {
    const data = await response.clone().json().catch(() => ({}));
    const code = data.error?.code;
    if (code === 'TOKEN_EXPIRED' || code === 'INVALID_TOKEN' || code === 'NO_TOKEN') {
      try {
        const newToken = await refreshOnce();
        baseHeaders['Authorization'] = `Bearer ${newToken}`;
        response = await fetch(url, { ...fetchOptions, headers: baseHeaders });
      } catch (refreshErr) {
        // Refresh falló → emitir evento global y limpiar tokens
        tokenStore.clear();
        window.dispatchEvent(new CustomEvent('auth:expired'));
        throw refreshErr;
      }
    }
  }

  // 204 No Content
  if (response.status === 204) return null;

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null);
  }

  if (!response.ok) {
    throw new ApiError(
      data?.error?.message || `HTTP ${response.status}`,
      {
        status: response.status,
        code: data?.error?.code,
        issues: data?.error?.issues,
      }
    );
  }

  return data;
}

// ───── Convenience helpers ───────────────────────────────────
export const api = {
  get: (path, options) => apiRequest(path, { ...options, method: 'GET' }),
  post: (path, body, options) => apiRequest(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => apiRequest(path, { ...options, method: 'PUT', body }),
  delete: (path, options) => apiRequest(path, { ...options, method: 'DELETE' }),
};

export const API_BASE_URL = API_BASE;
