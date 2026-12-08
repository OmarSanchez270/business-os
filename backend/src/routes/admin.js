// ═══════════════════════════════════════════════════════════════
//  ADMIN ROUTES — /admin/* (panel de activación de la plataforma)
//
//  Solo accesible para platform admins (PLATFORM_ADMIN_EMAILS).
//  Es la consola del VENDOR (BizOS), no de las orgs cliente:
//
//  GET /orgs             → todas las orgs con plan, seats y owner
//  PUT /orgs/:orgId/plan → activa/cambia el tier de una org
// ═══════════════════════════════════════════════════════════════
import { z } from 'zod';
import { requireAuth, requirePlatformAdmin } from '../middleware/auth.js';
import { query } from '../db/pool.js';
import { PLANS, maxSeats } from '../config/plans.js';
import { NotFoundError } from '../utils/errors.js';

const PLAN_KEYS = Object.keys(PLANS); // ['starter','core','elite','enterprise']

const setPlanSchema = z.object({
  plan: z.enum(PLAN_KEYS),
});

export default async function adminRoutes(app) {
  app.addHook('preHandler', requireAuth);
  app.addHook('preHandler', requirePlatformAdmin);

  // ─── GET /admin/orgs ───────────────────────────────────────
  app.get('/orgs', async () => {
    const result = await query(`
      SELECT
        o.id, o.slug, o.name, o.plan, o.created_at,
        COUNT(u.id) FILTER (WHERE u.is_active)::int AS active_users,
        (SELECT email FROM users
          WHERE org_id = o.id AND role = 'owner'
          ORDER BY created_at LIMIT 1) AS owner_email
      FROM orgs o
      LEFT JOIN users u ON u.org_id = o.id
      GROUP BY o.id
      ORDER BY o.created_at
    `);

    return {
      orgs: result.rows.map((o) => ({
        ...o,
        planLabel: PLANS[o.plan]?.label || o.plan,
        maxSeats: maxSeats(o.plan),
      })),
      plans: PLAN_KEYS.map((key) => ({ key, ...PLANS[key] })),
    };
  });

  // ─── PUT /admin/orgs/:orgId/plan ───────────────────────────
  app.put('/orgs/:orgId/plan', async (request) => {
    const { orgId } = request.params;
    const { plan } = setPlanSchema.parse(request.body);

    const current = await query('SELECT id, plan FROM orgs WHERE id = $1', [orgId]);
    if (current.rowCount === 0) {
      throw new NotFoundError('Organization not found', 'ORG_NOT_FOUND');
    }
    const previousPlan = current.rows[0].plan;

    const result = await query(`
      UPDATE orgs SET plan = $2 WHERE id = $1
      RETURNING id, slug, name, plan
    `, [orgId, plan]);

    // Audit en la org afectada: quién (platform admin) cambió qué
    await query(`
      INSERT INTO audit_log (org_id, user_id, action, entity_type, entity_id, diff)
      VALUES ($1, $2, 'update', 'org_plan', $1, $3)
    `, [orgId, request.auth.userId, {
      from: previousPlan,
      to: plan,
      by: request.auth.email,
      via: 'platform_admin_panel',
    }]);

    return {
      ...result.rows[0],
      planLabel: PLANS[plan]?.label || plan,
      maxSeats: maxSeats(plan),
    };
  });
}
