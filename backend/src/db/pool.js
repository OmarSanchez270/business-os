// ═══════════════════════════════════════════════════════════════
//  POSTGRES POOL — Conexión compartida con node-postgres
// ═══════════════════════════════════════════════════════════════
import pg from 'pg';
import { env } from '../config/env.js';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: env.databaseUrl,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  ssl: env.isProduction ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  console.error('[pg pool] Unexpected error on idle client:', err);
});

/**
 * Ejecuta una query con manejo de errores estándar.
 * @param {string} text - SQL query
 * @param {any[]} params - Parámetros de la query
 * @returns {Promise<{ rows: any[], rowCount: number }>}
 */
// Oculta literales sensibles (password, token, secret, hash) si llegaran a
// aparecer dentro del texto de una query antes de loggearla.
function sanitizeSql(sql) {
  return String(sql)
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/(password|token|secret|hash)\s*=\s*'[^']*'/gi, "$1='***'");
}

export async function query(text, params = []) {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    if (env.isDevelopment && process.env.LOG_QUERIES === 'true') {
      const ms = Date.now() - start;
      console.log(`[pg] ${ms}ms`, sanitizeSql(text).slice(0, 80));
    }
    return result;
  } catch (err) {
    // Nunca loggeamos los params (pueden traer hashes/tokens). El SQL solo
    // en desarrollo y sanitizado; en producción solo el mensaje de error.
    console.error('[pg] Query error:', err.message);
    if (env.isDevelopment) {
      console.error('[pg] SQL:', sanitizeSql(text));
    }
    throw err;
  }
}

/**
 * Ejecuta una transacción. Recibe un callback con el client.
 * @param {(client: pg.PoolClient) => Promise<T>} callback
 * @returns {Promise<T>}
 */
export async function transaction(callback) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Verifica que la DB esté accesible.
 */
export async function ping() {
  const result = await query('SELECT NOW() as now');
  return result.rows[0].now;
}

/**
 * Cierra la pool (para tests o shutdown limpio).
 */
export async function close() {
  await pool.end();
}
