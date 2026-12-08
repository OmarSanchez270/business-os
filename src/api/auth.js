// ═══════════════════════════════════════════════════════════════
//  AUTH API — Login, register, logout, me
// ═══════════════════════════════════════════════════════════════
import { api, tokenStore } from './client.js';

/**
 * Login con email + password.
 * Guarda tokens y devuelve { user, org }.
 */
export async function login(email, password) {
  const data = await api.post('/auth/login', { email, password }, { skipAuth: true });
  tokenStore.set({
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    user: data.user,
    org: data.org,
  });
  return { user: data.user, org: data.org };
}

/**
 * Registra una nueva organización + usuario owner.
 */
export async function register({ orgName, orgSlug, email, password, name, rfc }) {
  const data = await api.post('/auth/register', {
    orgName, orgSlug, email, password, name, rfc,
  }, { skipAuth: true });
  tokenStore.set({
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    user: data.user,
    org: data.org,
  });
  return { user: data.user, org: data.org };
}

/**
 * Cierra sesión (revoca refresh token y limpia storage).
 */
export async function logout() {
  const refreshToken = tokenStore.getRefresh();
  try {
    await api.post('/auth/logout', { refreshToken }, { skipAuth: true });
  } catch {
    // Si falla el endpoint, igual limpiamos local
  }
  tokenStore.clear();
}

/**
 * Obtiene el usuario actual del token.
 * Útil al iniciar la app para validar que el token sigue vivo.
 */
export async function getMe() {
  const data = await api.get('/auth/me');
  // Refrescar info en local storage
  tokenStore.set({ user: data.user, org: data.org });
  return data;
}

/**
 * Verifica si hay sesión activa (presencia de tokens).
 */
export function isAuthenticated() {
  return !!tokenStore.getAccess() && !!tokenStore.getRefresh();
}

export function getCurrentUser() {
  return tokenStore.getUser();
}

export function getCurrentOrg() {
  return tokenStore.getOrg();
}

/**
 * Solicita un token de reset de contraseña.
 * El backend genera el token; en dev lo devuelve, en prod enviaría email.
 */
export async function forgotPassword(email) {
  return await api.post('/auth/forgot-password', { email }, { skipAuth: true });
}

/**
 * Aplica el reset de contraseña usando el token recibido.
 */
export async function resetPassword(token, newPassword) {
  return await api.post('/auth/reset-password', { token, newPassword }, { skipAuth: true });
}

/**
 * Cambia la contraseña del usuario autenticado.
 * Requiere la contraseña actual. El backend revoca las demás sesiones.
 */
export async function changePassword(currentPassword, newPassword) {
  return await api.put('/auth/password', { currentPassword, newPassword });
}

/**
 * Acepta una invitación de equipo (crea usuario + logea).
 */
export async function acceptInvite({ token, name, password }) {
  const data = await api.post('/auth/invite/accept', { token, name, password }, { skipAuth: true });
  tokenStore.set({
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    user: data.user,
    org: data.org,
  });
  return { user: data.user, org: data.org };
}
