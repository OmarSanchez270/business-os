// ═══════════════════════════════════════════════════════════════
//  AUTH SERVICE — Lógica de autenticación
//  - login: valida credenciales, genera tokens, crea sesión
//  - register: crea org + user owner (signup empresarial)
//  - refresh: valida refresh token, genera nuevo access
//  - logout: revoca sesión
// ═══════════════════════════════════════════════════════════════
import bcrypt from 'bcrypt';
import { query, transaction } from '../db/pool.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
} from '../utils/jwt.js';
import {
  UnauthorizedError,
  BadRequestError,
  ConflictError,
  NotFoundError,
  ForbiddenError,
} from '../utils/errors.js';
import { env } from '../config/env.js';
import { planConfig } from '../config/plans.js';

const REFRESH_EXPIRES_DAYS = 7;
const MAX_ACTIVE_SESSIONS = 5;

/**
 * Login con email + password.
 * @returns { user, org, accessToken, refreshToken }
 */
export async function login({ email, password, deviceInfo, ipAddress }) {
  const result = await query(`
    SELECT
      u.id, u.email, u.name, u.role, u.password_hash, u.org_id, u.avatar_url,
      o.slug as org_slug, o.name as org_name, o.plan as org_plan
    FROM users u
    JOIN orgs o ON o.id = u.org_id
    WHERE u.email = $1
    LIMIT 1
  `, [email.toLowerCase()]);

  const user = result.rows[0];
  if (!user) {
    throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const passwordOk = await bcrypt.compare(password, user.password_hash);
  if (!passwordOk) {
    throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
  }

  // Plan Starter no incluye Portal — bloquear el acceso completo
  if (!planConfig(user.org_plan).portal) {
    throw new ForbiddenError(
      'Tu plan actual no incluye acceso al Business OS. Contacta al equipo comercial para hacer upgrade.',
      'PLAN_NO_PORTAL',
    );
  }

  // Update last_login
  await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);

  // Genera tokens
  const accessToken = signAccessToken({
    userId: user.id,
    orgId: user.org_id,
    role: user.role,
    email: user.email,
  });

  const refreshToken = signRefreshToken({ userId: user.id });

  // Guarda la sesión (hash del refresh)
  const expiresAt = new Date(Date.now() + REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000);
  await query(`
    INSERT INTO sessions (user_id, token_hash, device_info, ip_address, expires_at)
    VALUES ($1, $2, $3, $4, $5)
  `, [user.id, hashToken(refreshToken), deviceInfo, ipAddress, expiresAt]);

  // Límite de sesiones activas por usuario: revoca las más viejas si
  // se superan MAX_ACTIVE_SESSIONS. Evita acumulación ilimitada de
  // refresh tokens válidos (cada login dejaba una sesión para siempre).
  await query(`
    UPDATE sessions SET revoked_at = NOW()
    WHERE user_id = $1 AND revoked_at IS NULL
      AND id NOT IN (
        SELECT id FROM sessions
        WHERE user_id = $1 AND revoked_at IS NULL
        ORDER BY created_at DESC
        LIMIT $2
      )
  `, [user.id, MAX_ACTIVE_SESSIONS]);

  // Audit log
  await query(`
    INSERT INTO audit_log (org_id, user_id, action, ip_address, user_agent)
    VALUES ($1, $2, 'login', $3, $4)
  `, [user.org_id, user.id, ipAddress, deviceInfo]);

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatarUrl: user.avatar_url,
    },
    org: {
      id: user.org_id,
      slug: user.org_slug,
      name: user.org_name,
      plan: user.org_plan,
    },
    accessToken,
    refreshToken,
  };
}

/**
 * Registro de una nueva organización + usuario owner.
 * Crea: org, user (role=owner), todos los módulos default.
 */
export async function register({ orgName, orgSlug, email, password, name, rfc }) {
  if (password.length < 8) {
    throw new BadRequestError('Password must be at least 8 characters', 'WEAK_PASSWORD');
  }

  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);

  return await transaction(async (client) => {
    // 1. Crear org
    let org;
    try {
      const orgResult = await client.query(`
        INSERT INTO orgs (slug, name, rfc, plan)
        VALUES ($1, $2, $3, 'core')
        RETURNING id, slug, name, plan
      `, [orgSlug.toLowerCase(), orgName, rfc || null]);
      org = orgResult.rows[0];
    } catch (err) {
      if (err.code === '23505') {
        throw new ConflictError('Organization slug already taken', 'ORG_SLUG_TAKEN');
      }
      throw err;
    }

    // 2. Crear user owner
    let user;
    try {
      const userResult = await client.query(`
        INSERT INTO users (org_id, email, password_hash, name, role)
        VALUES ($1, $2, $3, $4, 'owner')
        RETURNING id, email, name, role, avatar_url
      `, [org.id, email.toLowerCase(), passwordHash, name]);
      user = userResult.rows[0];
    } catch (err) {
      if (err.code === '23505') {
        throw new ConflictError('Email already registered', 'EMAIL_TAKEN');
      }
      throw err;
    }

    // 3. Crear módulos default por sector
    const DEFAULT_MODULES = [
      ['ia', 'CRM Automático'], ['ia', 'Ventas (Cierres)'], ['ia', 'Agenda Inteligente'],
      ['ia', 'Gestión de Leads'], ['ia', 'Inventarios'],
      ['gestion', 'Gestión de Talentos'], ['gestion', 'Asistencias'], ['gestion', 'Preferencias'],
      ['gestion', 'Quejas y Solicitudes'], ['gestion', 'Capacitación'],
      ['conta', 'Resumen Ejecutivo'], ['conta', 'Estado de Resultados (P&L)'],
      ['conta', 'Balance General'], ['conta', 'Flujo de Caja'],
      ['conta', 'Análisis de Variaciones'], ['conta', 'Indicadores Financieros'],
      ['conta', 'Cartera y CxC'], ['conta', 'Deuda y Capital'],
      ['conta', 'Proyecciones y Forecast'], ['conta', 'Notas de Gestión'],
      ['mkt', 'Dashboard de Campañas'], ['mkt', 'Performance Ads'], ['mkt', 'SEO & Orgánico'],
      ['mkt', 'Redes Sociales'], ['mkt', 'Email Marketing'], ['mkt', 'Generación de Leads'],
      ['mkt', 'Content & Branding'], ['mkt', 'ROI & Atribución'],
      ['web', 'Activos Digitales'], ['web', 'Servidores & Cloud'], ['web', 'Deployments & CI/CD'],
      ['web', 'Seguridad & SSL'], ['web', 'Monitoreo & Uptime'],
      ['web', 'Modificaciones IA'], ['web', 'Costos & Recursos'],
      ['legal', 'Revisión de Contratos'], ['legal', 'Cumplimiento'],
    ];

    for (const [sector, modName] of DEFAULT_MODULES) {
      await client.query(`
        INSERT INTO modules (org_id, sector, name) VALUES ($1, $2, $3)
      `, [org.id, sector, modName]);
    }

    // 4. Tokens
    const accessToken = signAccessToken({
      userId: user.id,
      orgId: org.id,
      role: user.role,
      email: user.email,
    });
    const refreshToken = signRefreshToken({ userId: user.id });
    const expiresAt = new Date(Date.now() + REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000);

    await client.query(`
      INSERT INTO sessions (user_id, token_hash, expires_at)
      VALUES ($1, $2, $3)
    `, [user.id, hashToken(refreshToken), expiresAt]);

    return {
      user,
      org,
      accessToken,
      refreshToken,
    };
  });
}

/**
 * Refresh: genera nuevo access token usando un refresh válido.
 */
export async function refresh({ refreshToken }) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new UnauthorizedError('Invalid refresh token', 'INVALID_REFRESH');
  }

  // Verificar que la sesión exista y no esté revocada
  const tokenHash = hashToken(refreshToken);
  const sessionResult = await query(`
    SELECT s.id, s.expires_at, s.revoked_at,
           u.id as user_id, u.email, u.role, u.org_id,
           o.plan as org_plan
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    JOIN orgs o ON o.id = u.org_id
    WHERE s.token_hash = $1 AND s.user_id = $2
    LIMIT 1
  `, [tokenHash, payload.userId]);

  const session = sessionResult.rows[0];
  if (!session) {
    throw new UnauthorizedError('Session not found', 'SESSION_NOT_FOUND');
  }
  if (session.revoked_at) {
    throw new UnauthorizedError('Session was revoked', 'SESSION_REVOKED');
  }
  if (new Date(session.expires_at) < new Date()) {
    throw new UnauthorizedError('Session expired', 'SESSION_EXPIRED');
  }

  // Si la org bajó a Starter, cortar sesiones al renovar
  if (!planConfig(session.org_plan).portal) {
    throw new ForbiddenError(
      'Tu plan actual no incluye acceso al Business OS.',
      'PLAN_NO_PORTAL',
    );
  }

  const accessToken = signAccessToken({
    userId: session.user_id,
    orgId: session.org_id,
    role: session.role,
    email: session.email,
  });

  return { accessToken };
}

/**
 * Logout: revoca la sesión asociada al refresh token.
 */
export async function logout({ refreshToken }) {
  if (!refreshToken) return; // silently ok
  const tokenHash = hashToken(refreshToken);
  await query(`
    UPDATE sessions SET revoked_at = NOW() WHERE token_hash = $1 AND revoked_at IS NULL
  `, [tokenHash]);
}

/**
 * Obtiene info del usuario autenticado actual.
 */
export async function getMe(userId) {
  const result = await query(`
    SELECT
      u.id, u.email, u.name, u.role, u.avatar_url, u.last_login_at,
      o.id as org_id, o.slug as org_slug, o.name as org_name, o.plan as org_plan,
      o.rfc as org_rfc, o.settings as org_settings
    FROM users u
    JOIN orgs o ON o.id = u.org_id
    WHERE u.id = $1
    LIMIT 1
  `, [userId]);

  const row = result.rows[0];
  if (!row) {
    throw new NotFoundError('User not found', 'USER_NOT_FOUND');
  }

  return {
    user: {
      id: row.id,
      email: row.email,
      name: row.name,
      role: row.role,
      avatarUrl: row.avatar_url,
      lastLoginAt: row.last_login_at,
    },
    org: {
      id: row.org_id,
      slug: row.org_slug,
      name: row.org_name,
      plan: row.org_plan,
      rfc: row.org_rfc,
      settings: row.org_settings,
    },
  };
}
