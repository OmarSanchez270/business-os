// ═══════════════════════════════════════════════════════════════
//  USERS / TEAM ROUTES — /orgs/:orgId/users
//
//  GET  /              → lista miembros del equipo
//  PUT  /:userId       → cambiar rol o desactivar
//  DELETE /:userId     → desactivar usuario (soft)
//
//  INVITES sub-routes:
//  GET  /invites               → lista invitaciones pendientes
//  POST /invites               → crea invitación (genera token)
//  POST /invites/:token/revoke → revoca invitación
// ═══════════════════════════════════════════════════════════════
import crypto from 'node:crypto';
import { z } from 'zod';
import { requireAuth, requireOrgAccess, requireRole } from '../middleware/auth.js';
import { query } from '../db/pool.js';
import { NotFoundError, BadRequestError, ConflictError, ForbiddenError } from '../utils/errors.js';
import { assertSeatAvailable } from '../services/plan.service.js';

const INVITE_EXPIRY_DAYS = 7;

const updateUserSchema = z.object({
  role: z.enum(['admin', 'user']).optional(),
  isActive: z.boolean().optional(),
  name: z.string().min(2).max(255).optional(),
});

const inviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(['admin', 'user']).optional(),
});

export default async function userRoutes(app) {
  // ───────────────────────────────────────────────────────────
  //  Protected routes (require auth + org access + owner/admin)
  // ───────────────────────────────────────────────────────────

  // ─── GET /orgs/:orgId/users ────────────────────────────────
  app.get('/', {
    preHandler: [requireAuth, requireOrgAccess],
  }, async (request) => {
    const { orgId } = request.params;
    const { includeInactive } = request.query;

    let sql = `
      SELECT id, email, name, role, avatar_url, is_active, last_login_at, created_at
      FROM users
      WHERE org_id = $1
    `;
    if (includeInactive !== 'true') {
      sql += ' AND is_active = TRUE';
    }
    sql += ' ORDER BY role ASC, name ASC';

    const result = await query(sql, [orgId]);
    return { users: result.rows };
  });

  // ─── PUT /orgs/:orgId/users/:userId ────────────────────────
  app.put('/:userId', {
    preHandler: [requireAuth, requireOrgAccess, requireRole('owner', 'admin')],
  }, async (request) => {
    const { orgId, userId } = request.params;
    const body = updateUserSchema.parse(request.body);

    // No puedes editar tu propio rol
    if (userId === request.auth.userId && body.role !== undefined) {
      throw new BadRequestError('Cannot change your own role', 'SELF_ROLE_CHANGE');
    }

    // Verify user belongs to org
    const existing = await query(
      'SELECT id, role FROM users WHERE id = $1 AND org_id = $2',
      [userId, orgId],
    );
    if (existing.rowCount === 0) {
      throw new NotFoundError('User not found in this organization', 'USER_NOT_FOUND');
    }

    // No se puede cambiar el rol del owner
    if (existing.rows[0].role === 'owner') {
      throw new ForbiddenError('Cannot modify the organization owner', 'CANNOT_MODIFY_OWNER');
    }

    // Admins no pueden promover a otros a admin (solo owner puede)
    if (body.role === 'admin' && request.auth.role !== 'owner') {
      throw new ForbiddenError('Only the owner can promote users to admin', 'OWNER_ONLY');
    }

    // Reactivar un usuario ocupa un seat — validar límite del plan
    if (body.isActive === true) {
      const wasActive = (await query(
        'SELECT is_active FROM users WHERE id = $1', [userId],
      )).rows[0]?.is_active;
      if (!wasActive) {
        await assertSeatAvailable(orgId, { countPendingInvites: true });
      }
    }

    const fields = [];
    const params = [userId];
    let idx = 2;

    if (body.role !== undefined) {
      fields.push(`role = $${idx++}`);
      params.push(body.role);
    }
    if (body.isActive !== undefined) {
      fields.push(`is_active = $${idx++}`);
      params.push(body.isActive);
    }
    if (body.name !== undefined) {
      fields.push(`name = $${idx++}`);
      params.push(body.name);
    }

    if (fields.length === 0) {
      return existing.rows[0];
    }

    const result = await query(`
      UPDATE users SET ${fields.join(', ')}
      WHERE id = $1
      RETURNING id, email, name, role, is_active, avatar_url
    `, params);

    // Audit
    await query(`
      INSERT INTO audit_log (org_id, user_id, action, entity_type, entity_id, diff)
      VALUES ($1, $2, 'update', 'user', $3, $4)
    `, [orgId, request.auth.userId, userId, { changes: body }]);

    return result.rows[0];
  });

  // ─── DELETE /orgs/:orgId/users/:userId ─────────────────────
  // Soft-deactivate (no borra)
  app.delete('/:userId', {
    preHandler: [requireAuth, requireOrgAccess, requireRole('owner', 'admin')],
  }, async (request, reply) => {
    const { orgId, userId } = request.params;

    if (userId === request.auth.userId) {
      throw new BadRequestError('Cannot deactivate yourself', 'SELF_DEACTIVATE');
    }

    const existing = await query(
      'SELECT id, role FROM users WHERE id = $1 AND org_id = $2',
      [userId, orgId],
    );
    if (existing.rowCount === 0) {
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }
    if (existing.rows[0].role === 'owner') {
      throw new ForbiddenError('Cannot deactivate the organization owner', 'CANNOT_DEACTIVATE_OWNER');
    }

    await query('UPDATE users SET is_active = FALSE WHERE id = $1', [userId]);

    // Revoke all active sessions
    await query(`
      UPDATE sessions SET revoked_at = NOW()
      WHERE user_id = $1 AND revoked_at IS NULL
    `, [userId]);

    // Audit
    await query(`
      INSERT INTO audit_log (org_id, user_id, action, entity_type, entity_id)
      VALUES ($1, $2, 'delete', 'user', $3)
    `, [orgId, request.auth.userId, userId]);

    return reply.status(204).send();
  });

  // ─── GET /orgs/:orgId/users/invites ────────────────────────
  app.get('/invites', {
    preHandler: [requireAuth, requireOrgAccess, requireRole('owner', 'admin')],
  }, async (request) => {
    const { orgId } = request.params;

    const result = await query(`
      SELECT
        i.id, i.email, i.role, i.created_at, i.expires_at, i.token,
        u.name AS invited_by_name
      FROM org_invites i
      LEFT JOIN users u ON u.id = i.invited_by
      WHERE i.org_id = $1
        AND i.accepted_at IS NULL
        AND i.revoked_at IS NULL
        AND i.expires_at > NOW()
      ORDER BY i.created_at DESC
    `, [orgId]);

    return { invites: result.rows };
  });

  // ─── POST /orgs/:orgId/users/invites ───────────────────────
  app.post('/invites', {
    preHandler: [requireAuth, requireOrgAccess, requireRole('owner', 'admin')],
  }, async (request, reply) => {
    const { orgId } = request.params;
    const body = inviteSchema.parse(request.body);
    const email = body.email.toLowerCase();

    // Verificar que no exista ya un user activo con ese email en la org
    const existingUser = await query(
      'SELECT id FROM users WHERE org_id = $1 AND email = $2',
      [orgId, email],
    );
    if (existingUser.rowCount > 0) {
      throw new ConflictError('A user with this email already exists in the organization', 'USER_EXISTS');
    }

    // Verificar que no haya una invitación pendiente
    const existingInvite = await query(`
      SELECT id FROM org_invites
      WHERE org_id = $1 AND email = $2
        AND accepted_at IS NULL AND revoked_at IS NULL
        AND expires_at > NOW()
    `, [orgId, email]);
    if (existingInvite.rowCount > 0) {
      throw new ConflictError('There is already a pending invite for this email', 'INVITE_EXISTS');
    }

    // Only owner can invite admins
    if (body.role === 'admin' && request.auth.role !== 'owner') {
      throw new ForbiddenError('Only the owner can invite admin users', 'OWNER_ONLY');
    }

    // Límite de seats del plan: usuarios activos + invites pendientes
    await assertSeatAvailable(orgId, { countPendingInvites: true });

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + INVITE_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

    const result = await query(`
      INSERT INTO org_invites (org_id, email, role, token, invited_by, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, email, role, token, created_at, expires_at
    `, [orgId, email, body.role || 'user', token, request.auth.userId, expiresAt]);

    // Audit
    await query(`
      INSERT INTO audit_log (org_id, user_id, action, entity_type, entity_id, diff)
      VALUES ($1, $2, 'create', 'invite', $3, $4)
    `, [orgId, request.auth.userId, result.rows[0].id, { email, role: body.role || 'user' }]);

    return reply.status(201).send({
      invite: result.rows[0],
      // El link lo construye el frontend; el backend solo genera el token
      acceptUrl: `/invite/${token}`,
    });
  });

  // ─── POST /orgs/:orgId/users/invites/:token/revoke ────────
  app.post('/invites/:token/revoke', {
    preHandler: [requireAuth, requireOrgAccess, requireRole('owner', 'admin')],
  }, async (request) => {
    const { orgId, token } = request.params;

    const result = await query(`
      UPDATE org_invites
      SET revoked_at = NOW()
      WHERE org_id = $1 AND token = $2
        AND accepted_at IS NULL AND revoked_at IS NULL
      RETURNING id
    `, [orgId, token]);

    if (result.rowCount === 0) {
      throw new NotFoundError('Invite not found or already used/revoked', 'INVITE_NOT_FOUND');
    }

    return { ok: true };
  });

}
