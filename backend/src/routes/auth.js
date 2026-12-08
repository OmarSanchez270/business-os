// ═══════════════════════════════════════════════════════════════
//  AUTH ROUTES — /auth/*
//  POST /login            → tokens + user
//  POST /register         → crea org + owner + tokens
//  POST /refresh          → nuevo access token
//  POST /logout           → revoca sesión
//  GET  /me               → user actual
//  POST /invite/accept    → acepta invitación (público)
//  POST /forgot-password  → genera token de reset (público)
//  POST /reset-password   → aplica el reset con token (público)
// ═══════════════════════════════════════════════════════════════
import crypto from 'node:crypto';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import { requireAuth, isPlatformAdmin } from '../middleware/auth.js';
import * as authService from '../services/auth.service.js';
import { assertSeatAvailable } from '../services/plan.service.js';
import { query, transaction } from '../db/pool.js';
import { signAccessToken, signRefreshToken, hashToken } from '../utils/jwt.js';
import { NotFoundError, BadRequestError, ConflictError } from '../utils/errors.js';
import { env } from '../config/env.js';

// Política de contraseñas: mínimo 8 chars, con mayúscula, minúscula y dígito.
// Se aplica al CREAR/CAMBIAR contraseña (register, invite, reset).
const strongPassword = z.string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .max(128, 'La contraseña es demasiado larga')
  .regex(/[a-z]/, 'Debe incluir al menos una minúscula')
  .regex(/[A-Z]/, 'Debe incluir al menos una mayúscula')
  .regex(/[0-9]/, 'Debe incluir al menos un número');

const loginSchema = z.object({
  email: z.string().email(),
  // En login NO se valida complejidad (eso revela la política a un atacante);
  // solo un mínimo razonable para descartar requests basura.
  password: z.string().min(1).max(128),
});

const registerSchema = z.object({
  orgName: z.string().min(2).max(255),
  orgSlug: z.string().min(3).max(64).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  email: z.string().email(),
  password: strongPassword,
  name: z.string().min(2).max(255),
  rfc: z.string().min(12).max(13).optional(),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

// Límites estrictos anti fuerza-bruta para endpoints sensibles.
// En dev son más laxos para no estorbar el testing.
const authLimit = (devMax, prodMax) => ({
  config: {
    rateLimit: {
      max: env.isDevelopment ? devMax : prodMax,
      timeWindow: '1 minute',
    },
  },
});

export default async function authRoutes(app) {
  // ─── POST /auth/login ──────────────────────────────────────
  app.post('/login', authLimit(100, 10), async (request, reply) => {
    const body = loginSchema.parse(request.body);
    const result = await authService.login({
      email: body.email,
      password: body.password,
      deviceInfo: request.headers['user-agent'] || null,
      ipAddress: request.ip,
    });
    // Flag para que la UI muestre el panel de activación (vendor)
    result.user.platformAdmin = isPlatformAdmin(result.user.email);
    return reply.status(200).send(result);
  });

  // ─── POST /auth/register ───────────────────────────────────
  app.post('/register', authLimit(50, 5), async (request, reply) => {
    const body = registerSchema.parse(request.body);
    const result = await authService.register(body);
    result.user.platformAdmin = isPlatformAdmin(result.user.email);
    return reply.status(201).send(result);
  });

  // ─── POST /auth/refresh ────────────────────────────────────
  app.post('/refresh', async (request, reply) => {
    const body = refreshSchema.parse(request.body);
    const result = await authService.refresh({ refreshToken: body.refreshToken });
    return reply.status(200).send(result);
  });

  // ─── POST /auth/logout ─────────────────────────────────────
  app.post('/logout', async (request, reply) => {
    const body = refreshSchema.partial().parse(request.body || {});
    await authService.logout({ refreshToken: body.refreshToken });
    return reply.status(204).send();
  });

  // ─── GET /auth/me ──────────────────────────────────────────
  app.get('/me', { preHandler: requireAuth }, async (request) => {
    const data = await authService.getMe(request.auth.userId);
    data.user.platformAdmin = isPlatformAdmin(data.user.email);
    return data;
  });

  // ─── PUT /auth/password ────────────────────────────────────
  // Cambio de contraseña del usuario autenticado.
  // Requiere la contraseña actual (re-autenticación) y aplica la
  // política strongPassword a la nueva. Revoca el resto de sesiones
  // para invalidar refresh tokens robados.
  app.put('/password', {
    preHandler: requireAuth,
    ...authLimit(50, 5),
  }, async (request, reply) => {
    const body = z.object({
      currentPassword: z.string().min(1).max(128),
      newPassword: strongPassword,
    }).parse(request.body);

    const userId = request.auth.userId;

    const result = await query(
      'SELECT id, org_id, email, password_hash FROM users WHERE id = $1 LIMIT 1',
      [userId],
    );
    const user = result.rows[0];
    if (!user) {
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }

    const ok = await bcrypt.compare(body.currentPassword, user.password_hash);
    if (!ok) {
      throw new BadRequestError('La contraseña actual es incorrecta', 'INVALID_CURRENT_PASSWORD');
    }

    if (body.currentPassword === body.newPassword) {
      throw new BadRequestError('La nueva contraseña debe ser distinta a la actual', 'SAME_PASSWORD');
    }

    const passwordHash = await bcrypt.hash(body.newPassword, env.bcryptRounds);

    await transaction(async (client) => {
      await client.query(
        'UPDATE users SET password_hash = $1 WHERE id = $2',
        [passwordHash, userId],
      );
      // Revoca todas las sesiones (fuerza re-login en otros dispositivos).
      await client.query(
        'UPDATE sessions SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL',
        [userId],
      );
      await client.query(`
        INSERT INTO audit_log (org_id, user_id, action, entity_type, entity_id, diff)
        VALUES ($1, $2, 'update', 'user', $2, $3)
      `, [user.org_id, userId, { action: 'password_changed' }]);
    });

    return reply.send({ ok: true });
  });

  // ─── POST /auth/invite/accept ─────────────────────────────
  // Ruta PÚBLICA — el token de invitación es la autenticación.
  // Crea un usuario nuevo en la org de la invitación.
  app.post('/invite/accept', async (request, reply) => {
    const body = z.object({
      token: z.string().min(1),
      name: z.string().min(2).max(255),
      password: strongPassword,
    }).parse(request.body);

    // Buscar invite válida
    const inviteResult = await query(`
      SELECT i.id, i.org_id, i.email, i.role, i.expires_at,
             o.name AS org_name, o.slug AS org_slug, o.plan AS org_plan
      FROM org_invites i
      JOIN orgs o ON o.id = i.org_id
      WHERE i.token = $1
        AND i.accepted_at IS NULL
        AND i.revoked_at IS NULL
    `, [body.token]);

    if (inviteResult.rowCount === 0) {
      throw new NotFoundError('Invite not found or already used', 'INVITE_NOT_FOUND');
    }

    const invite = inviteResult.rows[0];

    if (new Date(invite.expires_at) < new Date()) {
      throw new BadRequestError('This invite has expired', 'INVITE_EXPIRED');
    }

    // Check email not already taken in org
    const existingUser = await query(
      'SELECT id FROM users WHERE org_id = $1 AND email = $2',
      [invite.org_id, invite.email],
    );
    if (existingUser.rowCount > 0) {
      throw new ConflictError('A user with this email already exists', 'USER_EXISTS');
    }

    // Seat del plan: la invitación ya comprometió su lugar, así que
    // solo validamos contra usuarios activos (sin contar pendientes).
    await assertSeatAvailable(invite.org_id, { countPendingInvites: false });

    const passwordHash = await bcrypt.hash(body.password, env.bcryptRounds);

    return await transaction(async (client) => {
      // Create user
      const userResult = await client.query(`
        INSERT INTO users (org_id, email, password_hash, name, role)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, email, name, role, avatar_url
      `, [invite.org_id, invite.email, passwordHash, body.name, invite.role]);

      const user = userResult.rows[0];

      // Mark invite as accepted
      await client.query(
        'UPDATE org_invites SET accepted_at = NOW() WHERE id = $1',
        [invite.id],
      );

      // Generate tokens
      const accessToken = signAccessToken({
        userId: user.id,
        orgId: invite.org_id,
        role: user.role,
        email: user.email,
      });
      const refreshToken = signRefreshToken({ userId: user.id });

      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await client.query(`
        INSERT INTO sessions (user_id, token_hash, expires_at)
        VALUES ($1, $2, $3)
      `, [user.id, hashToken(refreshToken), expiresAt]);

      // Audit
      await client.query(`
        INSERT INTO audit_log (org_id, user_id, action, entity_type, entity_id, diff)
        VALUES ($1, $2, 'create', 'user', $2, $3)
      `, [invite.org_id, user.id, { via: 'invite', inviteId: invite.id }]);

      return reply.status(201).send({
        user,
        org: {
          id: invite.org_id,
          slug: invite.org_slug,
          name: invite.org_name,
          plan: invite.org_plan,
        },
        accessToken,
        refreshToken,
      });
    });
  });

  // ─── POST /auth/forgot-password ────────────────────────────
  // Genera un token de reset. Sin email service, devuelve el
  // token/link para que un admin lo comparta manualmente.
  // En producción, aquí iría el envío de email.
  const RESET_TOKEN_EXPIRY_HOURS = 2;

  app.post('/forgot-password', authLimit(20, 3), async (request, reply) => {
    const startedAt = Date.now();
    // Iguala el tiempo de respuesta exista o no el email (anti timing-attack).
    // bcrypt/hashing del path "existe" tarda ~150-300ms; rellenamos hasta 350ms.
    const constantTime = async () => {
      const elapsed = Date.now() - startedAt;
      const target = 350 + Math.floor(Math.random() * 100); // jitter
      if (elapsed < target) {
        await new Promise((r) => setTimeout(r, target - elapsed));
      }
    };

    const body = z.object({
      email: z.string().email(),
    }).parse(request.body);

    const email = body.email.toLowerCase();

    // Buscar usuario (sin revelar si existe o no por seguridad)
    const userResult = await query(
      'SELECT id, org_id FROM users WHERE email = $1 AND is_active = TRUE LIMIT 1',
      [email],
    );

    if (userResult.rowCount === 0) {
      // Respuesta genérica — no revelar si el email existe.
      // Espera constante para no filtrar la inexistencia por timing.
      await constantTime();
      return { ok: true, message: 'If the email exists, a reset link has been generated.' };
    }

    const user = userResult.rows[0];

    // Invalidar tokens anteriores no usados
    await query(`
      UPDATE password_resets SET used_at = NOW()
      WHERE user_id = $1 AND used_at IS NULL
    `, [user.id]);

    // Generar nuevo token
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

    await query(`
      INSERT INTO password_resets (user_id, token_hash, expires_at)
      VALUES ($1, $2, $3)
    `, [user.id, tokenHash, expiresAt]);

    // Audit
    await query(`
      INSERT INTO audit_log (org_id, user_id, action, entity_type, diff)
      VALUES ($1, $2, 'create', 'password_reset', $3)
    `, [user.org_id, user.id, { email }]);

    // En producción: enviar email con el link
    // Por ahora: devolver el token (solo en dev) o mensaje genérico
    const response = {
      ok: true,
      message: 'If the email exists, a reset link has been generated.',
    };

    // Solo en dev: incluir el token para testing
    if (env.isDevelopment) {
      response.resetToken = rawToken;
      response.resetUrl = `/reset-password?token=${rawToken}`;
      response.expiresAt = expiresAt.toISOString();
    }

    await constantTime();
    return response;
  });

  // ─── POST /auth/reset-password ─────────────────────────────
  // Valida el token y cambia la contraseña.
  app.post('/reset-password', async (request, reply) => {
    const body = z.object({
      token: z.string().min(1),
      newPassword: strongPassword,
    }).parse(request.body);

    const tokenHash = hashToken(body.token);

    // Buscar token válido
    const resetResult = await query(`
      SELECT pr.id, pr.user_id, pr.expires_at,
             u.org_id, u.email
      FROM password_resets pr
      JOIN users u ON u.id = pr.user_id
      WHERE pr.token_hash = $1
        AND pr.used_at IS NULL
    `, [tokenHash]);

    if (resetResult.rowCount === 0) {
      throw new BadRequestError('Invalid or expired reset token', 'INVALID_RESET_TOKEN');
    }

    const reset = resetResult.rows[0];

    if (new Date(reset.expires_at) < new Date()) {
      // Marcar como usado para limpieza
      await query('UPDATE password_resets SET used_at = NOW() WHERE id = $1', [reset.id]);
      throw new BadRequestError('Reset token has expired', 'RESET_TOKEN_EXPIRED');
    }

    // Cambiar contraseña
    const passwordHash = await bcrypt.hash(body.newPassword, env.bcryptRounds);

    await transaction(async (client) => {
      // Actualizar password
      await client.query(
        'UPDATE users SET password_hash = $1 WHERE id = $2',
        [passwordHash, reset.user_id],
      );

      // Marcar token como usado
      await client.query(
        'UPDATE password_resets SET used_at = NOW() WHERE id = $1',
        [reset.id],
      );

      // Revocar todas las sesiones activas (fuerza re-login)
      await client.query(`
        UPDATE sessions SET revoked_at = NOW()
        WHERE user_id = $1 AND revoked_at IS NULL
      `, [reset.user_id]);

      // Audit
      await client.query(`
        INSERT INTO audit_log (org_id, user_id, action, entity_type, diff)
        VALUES ($1, $2, 'update', 'password_reset', $3)
      `, [reset.org_id, reset.user_id, { email: reset.email, action: 'password_changed' }]);
    });

    return { ok: true, message: 'Password has been reset successfully. Please log in again.' };
  });
}
