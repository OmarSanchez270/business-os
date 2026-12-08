// ═══════════════════════════════════════════════════════════════
//  JWT — Helpers para firmar/verificar access y refresh tokens
// ═══════════════════════════════════════════════════════════════
import { createHash, randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Firma un access token (corto: 15min).
 * Payload incluye: userId, orgId, role.
 */
export function signAccessToken(payload) {
  return jwt.sign(payload, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpires,
  });
}

/**
 * Firma un refresh token (largo: 7d).
 * Solo incluye userId — se valida contra la tabla sessions.
 */
export function signRefreshToken(payload) {
  return jwt.sign(payload, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpires,
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwt.accessSecret);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, env.jwt.refreshSecret);
}

/**
 * Hash SHA-256 de un token para almacenarlo en la DB.
 * No guardamos el token plano — solo su hash.
 */
export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

/**
 * Genera un random ID para session tracking.
 */
export function generateRandomId() {
  return randomBytes(16).toString('hex');
}
