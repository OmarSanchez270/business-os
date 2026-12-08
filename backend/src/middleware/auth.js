// ═══════════════════════════════════════════════════════════════
//  AUTH MIDDLEWARE — Verifica JWT y carga contexto multi-tenant
//  Inyecta { userId, orgId, role } en request.auth
// ═══════════════════════════════════════════════════════════════
import { verifyAccessToken } from '../utils/jwt.js';
import { UnauthorizedError, ForbiddenError } from '../utils/errors.js';
import { query } from '../db/pool.js';
import { env } from '../config/env.js';

/**
 * Hook de Fastify: requiere un access token válido.
 * Uso: fastify.addHook('preHandler', requireAuth)
 *       o como preHandler en una ruta específica.
 */
export async function requireAuth(request, _reply) {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or invalid Authorization header', 'NO_TOKEN');
  }

  const token = authHeader.slice(7);

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new UnauthorizedError('Token expired', 'TOKEN_EXPIRED');
    }
    throw new UnauthorizedError('Invalid token', 'INVALID_TOKEN');
  }

  // Revalidar que el usuario siga activo: sin esto, un access token
  // vigente (hasta 15 min) seguiría funcionando después de que un
  // admin desactivó al usuario. Es un lookup por PK — barato.
  const userResult = await query(
    'SELECT is_active FROM users WHERE id = $1 LIMIT 1',
    [payload.userId],
  );
  if (!userResult.rows[0]?.is_active) {
    throw new UnauthorizedError('User is deactivated', 'USER_DEACTIVATED');
  }

  request.auth = {
    userId: payload.userId,
    orgId: payload.orgId,
    role: payload.role,
    email: payload.email,
  };
}

/**
 * Verifica que el orgId del path coincida con el del token.
 * Previene acceso cruzado entre orgs.
 */
export async function requireOrgAccess(request, _reply) {
  if (!request.auth) {
    throw new UnauthorizedError('Auth required first');
  }

  const pathOrgId = request.params.orgId;
  if (!pathOrgId) return; // sin orgId en path, no aplica

  if (pathOrgId !== request.auth.orgId) {
    throw new ForbiddenError('Cannot access resources from a different organization', 'ORG_MISMATCH');
  }
}

/**
 * true si el email pertenece al dueño de la plataforma (BizOS).
 * La lista vive en PLATFORM_ADMIN_EMAILS — no es editable desde la UI.
 */
export function isPlatformAdmin(email) {
  return env.platformAdminEmails.includes(String(email || '').toLowerCase());
}

/**
 * Requiere que el usuario autenticado sea platform admin (vendor).
 * Para el panel de activación de planes — NO es un rol de org.
 */
export async function requirePlatformAdmin(request, _reply) {
  if (!request.auth) {
    throw new UnauthorizedError('Auth required first');
  }
  if (!isPlatformAdmin(request.auth.email)) {
    throw new ForbiddenError('Platform admin access required', 'PLATFORM_ADMIN_ONLY');
  }
}

/**
 * Requiere uno de los roles especificados.
 * Uso: { preHandler: [requireAuth, requireRole('admin', 'owner')] }
 */
export function requireRole(...allowedRoles) {
  return async function (request, _reply) {
    if (!request.auth) {
      throw new UnauthorizedError('Auth required first');
    }
    if (!allowedRoles.includes(request.auth.role)) {
      throw new ForbiddenError(`Requires one of roles: ${allowedRoles.join(', ')}`, 'INSUFFICIENT_ROLE');
    }
  };
}
