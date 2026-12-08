// ═══════════════════════════════════════════════════════════════
//  AUDIT LOG ROUTES — /orgs/:orgId/audit
//
//  GET /              → lista de eventos (filtros, paginación)
//  GET /summary       → conteos agrupados por action (últimos N días)
// ═══════════════════════════════════════════════════════════════
import { requireAuth, requireOrgAccess, requireRole } from '../middleware/auth.js';
import { query } from '../db/pool.js';

export default async function auditRoutes(app) {
  app.addHook('preHandler', requireAuth);
  app.addHook('preHandler', requireOrgAccess);
  // Solo owner/admin pueden ver el audit log
  app.addHook('preHandler', requireRole('owner', 'admin'));

  // ─── GET /orgs/:orgId/audit ────────────────────────────────
  app.get('/', async (request) => {
    const { orgId } = request.params;
    const {
      action,        // 'create' | 'update' | 'delete' | 'login' | 'import'
      entityType,    // 'module_entry' | 'kpi_snapshot' | 'user' | ...
      entityId,
      userId,
      from,          // ISO date string — inclusive
      to,            // ISO date string — inclusive
      limit = '50',
      offset = '0',
    } = request.query;

    let sql = `
      SELECT
        al.id, al.action, al.entity_type, al.entity_id,
        al.diff, al.ip_address, al.user_agent, al.created_at,
        u.name  AS user_name,
        u.email AS user_email
      FROM audit_log al
      LEFT JOIN users u ON u.id = al.user_id
      WHERE al.org_id = $1
    `;
    const params = [orgId];
    let idx = 2;

    if (action) {
      sql += ` AND al.action = $${idx++}`;
      params.push(action);
    }
    if (entityType) {
      sql += ` AND al.entity_type = $${idx++}`;
      params.push(entityType);
    }
    if (entityId) {
      sql += ` AND al.entity_id = $${idx++}`;
      params.push(entityId);
    }
    if (userId) {
      sql += ` AND al.user_id = $${idx++}`;
      params.push(userId);
    }
    if (from) {
      sql += ` AND al.created_at >= $${idx++}`;
      params.push(new Date(from));
    }
    if (to) {
      sql += ` AND al.created_at <= $${idx++}`;
      params.push(new Date(to));
    }

    // Count before pagination
    const countSql = sql.replace(
      /SELECT[\s\S]+?FROM audit_log/,
      'SELECT COUNT(*)::int AS total FROM audit_log',
    );
    // Strip the LEFT JOIN for count (faster)
    const countSqlClean = countSql.replace(/LEFT JOIN users[\s\S]+?WHERE/, 'WHERE');

    sql += ` ORDER BY al.created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
    params.push(parseInt(limit, 10), parseInt(offset, 10));

    const [dataResult, countResult] = await Promise.all([
      query(sql, params),
      query(countSqlClean, params.slice(0, idx - 1)), // sin limit/offset
    ]);

    return {
      events: dataResult.rows,
      pagination: {
        total: countResult.rows[0].total,
        limit: parseInt(limit, 10),
        offset: parseInt(offset, 10),
      },
    };
  });

  // ─── GET /orgs/:orgId/audit/summary ────────────────────────
  // Conteos por acción en los últimos N días (default 30).
  app.get('/summary', async (request) => {
    const { orgId } = request.params;
    const { days = '30' } = request.query;

    const result = await query(`
      SELECT action, COUNT(*)::int AS count
      FROM audit_log
      WHERE org_id = $1
        AND created_at >= NOW() - ($2 || ' days')::interval
      GROUP BY action
      ORDER BY count DESC
    `, [orgId, parseInt(days, 10)]);

    return {
      summary: result.rows,
      days: parseInt(days, 10),
    };
  });
}
