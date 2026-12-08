// ═══════════════════════════════════════════════════════════════
//  NOTIFICATIONS API — Cliente para campanita en header
// ═══════════════════════════════════════════════════════════════
import { api } from './client.js';
import { getCurrentOrg } from './auth.js';

function orgPrefix() {
  const org = getCurrentOrg();
  if (!org?.id) throw new Error('No active organization');
  return `/orgs/${org.id}/notifications`;
}

export async function listNotifications({ unread = false, limit = 50 } = {}) {
  const query = { limit };
  if (unread) query.unread = 'true';
  return await api.get(orgPrefix(), { query });
}

export async function unreadCount() {
  return await api.get(`${orgPrefix()}/unread-count`);
}

export async function markRead(notificationId) {
  return await api.post(`${orgPrefix()}/${notificationId}/read`);
}

export async function markAllRead() {
  return await api.post(`${orgPrefix()}/read-all`);
}

export async function deleteNotification(notificationId) {
  return await api.delete(`${orgPrefix()}/${notificationId}`);
}
