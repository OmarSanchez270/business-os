// ═══════════════════════════════════════════════════════════════
//  USERS API — Cliente para gestión de equipo e invitaciones
// ═══════════════════════════════════════════════════════════════
import { api } from './client.js';
import { getCurrentOrg } from './auth.js';

function orgPrefix() {
  const org = getCurrentOrg();
  if (!org?.id) throw new Error('No active organization');
  return `/orgs/${org.id}/users`;
}

// ─── Team members ────────────────────────────────────────────

export async function listUsers({ includeInactive = false } = {}) {
  const query = {};
  if (includeInactive) query.includeInactive = 'true';
  return await api.get(orgPrefix(), { query });
}

export async function updateUser(userId, { role, isActive, name } = {}) {
  const body = {};
  if (role !== undefined) body.role = role;
  if (isActive !== undefined) body.isActive = isActive;
  if (name !== undefined) body.name = name;
  return await api.put(`${orgPrefix()}/${userId}`, body);
}

export async function deactivateUser(userId) {
  return await api.delete(`${orgPrefix()}/${userId}`);
}

// ─── Invites ─────────────────────────────────────────────────

export async function listInvites() {
  return await api.get(`${orgPrefix()}/invites`);
}

export async function createInvite({ email, role } = {}) {
  const body = { email };
  if (role) body.role = role;
  return await api.post(`${orgPrefix()}/invites`, body);
}

export async function revokeInvite(token) {
  return await api.post(`${orgPrefix()}/invites/${token}/revoke`);
}

/**
 * Acepta una invitación — crea el usuario y devuelve tokens.
 * NOTA: esta ruta no requiere auth (el token es la autenticación).
 * Pero la ruta del backend está bajo /orgs/:orgId/users/invites/accept,
 * así que necesitamos conocer el orgId. Para simplificar, el endpoint
 * acepta el token y el backend lo valida sin orgId en el path.
 *
 * Como workaround usamos una llamada directa sin orgPrefix.
 */
export async function acceptInvite({ token, name, password }) {
  // We need the orgId from the invite, but we don't have it yet.
  // The accept endpoint needs to be accessible without auth.
  // We'll call via a special org-agnostic path.
  return await api.post('/auth/invite/accept', { token, name, password });
}
