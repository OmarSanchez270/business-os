// ═══════════════════════════════════════════════════════════════
//  MODULE SERVICE — CRUD universal sobre módulos y entries
//  Funciona para TODOS los módulos del sistema porque la data se
//  guarda en JSONB (data column).
// ═══════════════════════════════════════════════════════════════
import { query, transaction } from '../db/pool.js';
import { NotFoundError, BadRequestError, ForbiddenError } from '../utils/errors.js';
import { allowedSectors, assertSectorAllowed } from './plan.service.js';

/**
 * Lista todos los módulos activos de una org.
 * Solo devuelve módulos de sectores incluidos en el plan de la org.
 */
export async function listModules(orgId, { sector } = {}) {
  const planSectors = await allowedSectors(orgId);
  let sql = `
    SELECT id, sector, name, config, is_active, created_at, updated_at
    FROM modules
    WHERE org_id = $1 AND is_active = TRUE AND sector = ANY($2)
  `;
  const params = [orgId, planSectors];
  if (sector) {
    sql += ' AND sector = $3';
    params.push(sector);
  }
  sql += ' ORDER BY sector, name';
  const result = await query(sql, params);
  return result.rows;
}

/**
 * Obtiene un módulo por ID o por nombre (dentro de la org).
 *
 * CHOKEPOINT de plan: todas las operaciones de entries y KPIs pasan
 * por aquí, así que el gating de sector se aplica una sola vez.
 * Si el sector del módulo no está en el plan → 403 SECTOR_NOT_IN_PLAN.
 */
export async function getModule(orgId, idOrName) {
  const isUuid = /^[0-9a-f-]{36}$/i.test(idOrName);
  const result = await query(`
    SELECT id, sector, name, config, is_active, created_at, updated_at
    FROM modules
    WHERE org_id = $1 AND ${isUuid ? 'id = $2' : 'name = $2'} AND is_active = TRUE
    LIMIT 1
  `, [orgId, idOrName]);

  const mod = result.rows[0];
  if (!mod) {
    throw new NotFoundError(`Module not found: ${idOrName}`, 'MODULE_NOT_FOUND');
  }

  await assertSectorAllowed(orgId, mod.sector);
  return mod;
}

/**
 * Lista entries de un módulo con paginación y filtros.
 */
export async function listEntries(orgId, moduleIdOrName, {
  limit = 50,
  offset = 0,
  search = null,
  filters = {},
} = {}) {
  const mod = await getModule(orgId, moduleIdOrName);

  // Clamp de paginación: previene DoS por resource exhaustion
  // (ej: ?limit=9999999&offset=-1000000)
  limit = Number.isFinite(limit) ? Math.min(Math.max(Math.trunc(limit), 1), 500) : 50;
  offset = Number.isFinite(offset) ? Math.max(Math.trunc(offset), 0) : 0;

  let sql = `
    SELECT
      me.id, me.data, me.created_at, me.updated_at,
      uc.name as created_by_name, uu.name as updated_by_name
    FROM module_entries me
    LEFT JOIN users uc ON uc.id = me.created_by
    LEFT JOIN users uu ON uu.id = me.updated_by
    WHERE me.org_id = $1 AND me.module_id = $2 AND me.deleted_at IS NULL
  `;
  const params = [orgId, mod.id];
  let paramIdx = 3;

  // Búsqueda full-text en JSONB (data::text)
  if (search) {
    sql += ` AND me.data::text ILIKE $${paramIdx}`;
    params.push(`%${search}%`);
    paramIdx++;
  }

  // Filtros por campo (filters.fieldName = value)
  // El KEY se parametriza también (->> $n) para evitar cualquier
  // concatenación de input no confiable en el SQL. El value ya iba
  // parametrizado. Se ignoran keys vacíos o anormalmente largos.
  for (const [rawKey, value] of Object.entries(filters || {})) {
    const key = String(rawKey).trim();
    if (!key || key.length > 128) continue;
    // Solo valores escalares como filtro (no objetos/arrays anidados)
    if (value === null || typeof value === 'object') continue;

    sql += ` AND me.data->>$${paramIdx} = $${paramIdx + 1}`;
    params.push(key, String(value));
    paramIdx += 2;
  }

  sql += ` ORDER BY me.created_at DESC LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`;
  params.push(limit, offset);

  const [entriesResult, countResult] = await Promise.all([
    query(sql, params),
    query(`
      SELECT COUNT(*)::int as total
      FROM module_entries
      WHERE org_id = $1 AND module_id = $2 AND deleted_at IS NULL
    `, [orgId, mod.id]),
  ]);

  return {
    module: mod,
    entries: entriesResult.rows,
    pagination: {
      total: countResult.rows[0].total,
      limit,
      offset,
    },
  };
}

/**
 * Obtiene un entry por ID.
 */
export async function getEntry(orgId, entryId) {
  const result = await query(`
    SELECT id, module_id, data, created_at, updated_at, created_by, updated_by
    FROM module_entries
    WHERE org_id = $1 AND id = $2 AND deleted_at IS NULL
    LIMIT 1
  `, [orgId, entryId]);

  const entry = result.rows[0];
  if (!entry) {
    throw new NotFoundError('Entry not found', 'ENTRY_NOT_FOUND');
  }
  return entry;
}

/**
 * Crea un entry nuevo en el módulo.
 */
export async function createEntry(orgId, moduleIdOrName, { data, userId }) {
  const mod = await getModule(orgId, moduleIdOrName);

  if (!data || typeof data !== 'object') {
    throw new BadRequestError('Field "data" must be an object', 'INVALID_DATA');
  }

  return await transaction(async (client) => {
    const result = await client.query(`
      INSERT INTO module_entries (org_id, module_id, data, created_by, updated_by)
      VALUES ($1, $2, $3, $4, $4)
      RETURNING id, data, created_at, updated_at
    `, [orgId, mod.id, data, userId]);

    const entry = result.rows[0];

    // Audit
    await client.query(`
      INSERT INTO audit_log (org_id, user_id, action, entity_type, entity_id, diff)
      VALUES ($1, $2, 'create', 'module_entry', $3, $4)
    `, [orgId, userId, entry.id, { after: data }]);

    return { ...entry, module: mod };
  });
}

/**
 * Actualiza un entry existente (merge o replace).
 */
export async function updateEntry(orgId, entryId, { data, userId, replace = false }) {
  if (!data || typeof data !== 'object') {
    throw new BadRequestError('Field "data" must be an object', 'INVALID_DATA');
  }

  return await transaction(async (client) => {
    // Get before for audit
    const beforeResult = await client.query(`
      SELECT data FROM module_entries
      WHERE org_id = $1 AND id = $2 AND deleted_at IS NULL
    `, [orgId, entryId]);

    if (beforeResult.rowCount === 0) {
      throw new NotFoundError('Entry not found', 'ENTRY_NOT_FOUND');
    }

    const before = beforeResult.rows[0].data;
    const newData = replace ? data : { ...before, ...data };

    const result = await client.query(`
      UPDATE module_entries
      SET data = $1, updated_by = $2
      WHERE org_id = $3 AND id = $4
      RETURNING id, data, updated_at
    `, [newData, userId, orgId, entryId]);

    await client.query(`
      INSERT INTO audit_log (org_id, user_id, action, entity_type, entity_id, diff)
      VALUES ($1, $2, 'update', 'module_entry', $3, $4)
    `, [orgId, userId, entryId, { before, after: newData }]);

    return result.rows[0];
  });
}

/**
 * Soft-delete de un entry.
 */
export async function deleteEntry(orgId, entryId, { userId }) {
  return await transaction(async (client) => {
    const result = await client.query(`
      UPDATE module_entries
      SET deleted_at = NOW(), updated_by = $1
      WHERE org_id = $2 AND id = $3 AND deleted_at IS NULL
      RETURNING id, data
    `, [userId, orgId, entryId]);

    if (result.rowCount === 0) {
      throw new NotFoundError('Entry not found', 'ENTRY_NOT_FOUND');
    }

    await client.query(`
      INSERT INTO audit_log (org_id, user_id, action, entity_type, entity_id, diff)
      VALUES ($1, $2, 'delete', 'module_entry', $3, $4)
    `, [orgId, userId, entryId, { before: result.rows[0].data }]);

    return { id: entryId, deleted: true };
  });
}

/**
 * Bulk-create: inserta múltiples entries en una sola transacción.
 * Devuelve las entries creadas y un conteo.
 *
 * @param {string} orgId
 * @param {string} moduleIdOrName
 * @param {object} opts
 * @param {object[]} opts.items   - array de { data: {...} }
 * @param {string}   opts.userId
 * @returns {{ created: number, entries: object[] }}
 */
export async function bulkCreateEntries(orgId, moduleIdOrName, { items, userId }) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new BadRequestError('items must be a non-empty array', 'INVALID_ITEMS');
  }
  if (items.length > 500) {
    throw new BadRequestError('Maximum 500 items per batch', 'TOO_MANY_ITEMS');
  }

  const mod = await getModule(orgId, moduleIdOrName);

  return await transaction(async (client) => {
    const entries = [];

    for (const item of items) {
      const data = item.data || item;
      if (!data || typeof data !== 'object') continue;

      const result = await client.query(`
        INSERT INTO module_entries (org_id, module_id, data, created_by, updated_by)
        VALUES ($1, $2, $3, $4, $4)
        RETURNING id, data, created_at
      `, [orgId, mod.id, data, userId]);

      entries.push(result.rows[0]);
    }

    // Single audit log entry for the whole batch
    if (entries.length > 0) {
      await client.query(`
        INSERT INTO audit_log (org_id, user_id, action, entity_type, diff)
        VALUES ($1, $2, 'create', 'module_entry', $3)
      `, [orgId, userId, {
        bulk: true,
        module: mod.name,
        count: entries.length,
        ids: entries.map((e) => e.id),
      }]);
    }

    return { created: entries.length, entries, module: mod };
  });
}

/**
 * Bulk-delete: soft-delete de múltiples entries.
 *
 * @param {string}   orgId
 * @param {string[]} entryIds
 * @param {object}   opts
 * @param {string}   opts.userId
 * @returns {{ deleted: number }}
 */
export async function bulkDeleteEntries(orgId, entryIds, { userId }) {
  if (!Array.isArray(entryIds) || entryIds.length === 0) {
    throw new BadRequestError('entryIds must be a non-empty array', 'INVALID_IDS');
  }
  if (entryIds.length > 500) {
    throw new BadRequestError('Maximum 500 items per batch', 'TOO_MANY_ITEMS');
  }

  return await transaction(async (client) => {
    const result = await client.query(`
      UPDATE module_entries
      SET deleted_at = NOW(), updated_by = $1
      WHERE org_id = $2
        AND id = ANY($3::uuid[])
        AND deleted_at IS NULL
      RETURNING id
    `, [userId, orgId, entryIds]);

    if (result.rowCount > 0) {
      await client.query(`
        INSERT INTO audit_log (org_id, user_id, action, entity_type, diff)
        VALUES ($1, $2, 'delete', 'module_entry', $3)
      `, [orgId, userId, {
        bulk: true,
        count: result.rowCount,
        ids: result.rows.map((r) => r.id),
      }]);
    }

    return { deleted: result.rowCount };
  });
}

/**
 * Bulk-update: actualiza múltiples entries con el mismo patch de datos.
 *
 * @param {string}   orgId
 * @param {string[]} entryIds
 * @param {object}   opts
 * @param {object}   opts.data    - campos a mergear en cada entry
 * @param {string}   opts.userId
 * @returns {{ updated: number }}
 */
export async function bulkUpdateEntries(orgId, entryIds, { data, userId }) {
  if (!Array.isArray(entryIds) || entryIds.length === 0) {
    throw new BadRequestError('entryIds must be a non-empty array', 'INVALID_IDS');
  }
  if (entryIds.length > 500) {
    throw new BadRequestError('Maximum 500 items per batch', 'TOO_MANY_ITEMS');
  }
  if (!data || typeof data !== 'object') {
    throw new BadRequestError('data must be an object', 'INVALID_DATA');
  }

  return await transaction(async (client) => {
    const result = await client.query(`
      UPDATE module_entries
      SET data = data || $1::jsonb, updated_by = $2
      WHERE org_id = $3
        AND id = ANY($4::uuid[])
        AND deleted_at IS NULL
      RETURNING id
    `, [JSON.stringify(data), userId, orgId, entryIds]);

    if (result.rowCount > 0) {
      await client.query(`
        INSERT INTO audit_log (org_id, user_id, action, entity_type, diff)
        VALUES ($1, $2, 'update', 'module_entry', $3)
      `, [orgId, userId, {
        bulk: true,
        count: result.rowCount,
        ids: result.rows.map((r) => r.id),
        patch: data,
      }]);
    }

    return { updated: result.rowCount };
  });
}

/**
 * Obtiene el snapshot KPI actual de un módulo.
 */
export async function getKpis(orgId, moduleIdOrName, period = 'current') {
  const mod = await getModule(orgId, moduleIdOrName);
  const result = await query(`
    SELECT id, period, values, generated_at
    FROM kpi_snapshots
    WHERE org_id = $1 AND module_id = $2 AND period = $3
    LIMIT 1
  `, [orgId, mod.id, period]);

  return result.rows[0] || {
    module_id: mod.id,
    period,
    values: {},
    generated_at: null,
  };
}

/**
 * Upsert KPIs para un módulo y período.
 */
export async function setKpis(orgId, moduleIdOrName, { values, period = 'current', userId }) {
  if (!values || typeof values !== 'object') {
    throw new BadRequestError('Field "values" must be an object', 'INVALID_VALUES');
  }
  const mod = await getModule(orgId, moduleIdOrName);

  return await transaction(async (client) => {
    const result = await client.query(`
      INSERT INTO kpi_snapshots (org_id, module_id, period, values)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (module_id, period)
      DO UPDATE SET values = EXCLUDED.values, generated_at = NOW()
      RETURNING id, period, values, generated_at
    `, [orgId, mod.id, period, values]);

    await client.query(`
      INSERT INTO audit_log (org_id, user_id, action, entity_type, entity_id, diff)
      VALUES ($1, $2, 'update', 'kpi_snapshot', $3, $4)
    `, [orgId, userId, result.rows[0].id, { after: values }]);

    return result.rows[0];
  });
}
