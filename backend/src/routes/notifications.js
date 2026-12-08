// ═══════════════════════════════════════════════════════════════
//  NOTIFICATIONS ROUTES — /orgs/:orgId/notifications/*
//
//  GET  /              → lista notificaciones (filtro opcional unread=true)
//  GET  /unread-count  → cuántas no leídas
//  POST /:id/read      → marca como leída
//  POST /read-all      → marca todas como leídas
//  DELETE /:id         → borrar notificación
// ═══════════════════════════════════════════════════════════════
import { requireAuth, requireOrgAccess } from '../middleware/auth.js';
import { query } from '../db/pool.js';
import { NotFoundError } from '../utils/errors.js';

export default async function notificationRoutes(app) {
  app.addHook('preHandler', requireAuth);
  app.addHook('preHandler', requireOrgAccess);

  // ─── GET /orgs/:orgId/notifications ────────────────────────
  app.get('/', async (request) => {
    const { orgId } = request.params;
    const { unread, limit = '50' } = request.query;

    let sql = `
      SELECT id, type, title, body, sector, metadata, read_at, created_at
      FROM notifications
      WHERE org_id = $1 AND (user_id IS NULL OR user_id = $2)
    `;
    const params = [orgId, request.auth.userId];

    if (unread === 'true') {
      sql += ' AND read_at IS NULL';
    }

    sql += ' ORDER BY created_at DESC LIMIT $3';
    params.push(parseInt(limit, 10));

    const result = await query(sql, params);
    return { notifications: result.rows };
  });

  // ─── GET /orgs/:orgId/notifications/unread-count ───────────
  app.get('/unread-count', async (request) => {
    const { orgId } = request.params;
    const result = await query(`
      SELECT COUNT(*)::int AS n
      FROM notifications
      WHERE org_id = $1
        AND (user_id IS NULL OR user_id = $2)
        AND read_at IS NULL
    `, [orgId, request.auth.userId]);
    return { count: result.rows[0].n };
  });

  // ─── POST /orgs/:orgId/notifications/:id/read ──────────────
  app.post('/:notificationId/read', async (request) => {
    const { orgId, notificationId } = request.params;
    const result = await query(`
      UPDATE notifications
      SET read_at = NOW()
      WHERE org_id = $1 AND id = $2 AND read_at IS NULL
      RETURNING id, read_at
    `, [orgId, notificationId]);
    if (result.rowCount === 0) {
      // Either not found or already read — return current state
      const check = await query('SELECT id FROM notifications WHERE org_id = $1 AND id = $2', [orgId, notificationId]);
      if (check.rowCount === 0) throw new NotFoundError('Notification not found', 'NOTIF_NOT_FOUND');
    }
    return { ok: true };
  });

  // ─── POST /orgs/:orgId/notifications/read-all ──────────────
  app.post('/read-all', async (request) => {
    const { orgId } = request.params;
    const result = await query(`
      UPDATE notifications
      SET read_at = NOW()
      WHERE org_id = $1
        AND (user_id IS NULL OR user_id = $2)
        AND read_at IS NULL
    `, [orgId, request.auth.userId]);
    return { ok: true, updated: result.rowCount };
  });

  // ─── DELETE /orgs/:orgId/notifications/:id ─────────────────
  app.delete('/:notificationId', async (request, reply) => {
    const { orgId, notificationId } = request.params;
    const result = await query(`
      DELETE FROM notifications
      WHERE org_id = $1 AND id = $2
        AND (user_id IS NULL OR user_id = $3)
    `, [orgId, notificationId, request.auth.userId]);
    if (result.rowCount === 0) throw new NotFoundError('Notification not found', 'NOTIF_NOT_FOUND');
    return reply.status(204).send();
  });
}
