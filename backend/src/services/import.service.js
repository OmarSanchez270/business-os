// ═══════════════════════════════════════════════════════════════
//  IMPORT SERVICE — Parseo server-side de XLSX / CSV
//
//  Flujo:
//    1. Recibe buffer + metadata (moduleName, orgId, userId)
//    2. Crea un import_job con status 'processing'
//    3. Parsea el archivo con la librería xlsx
//    4. Valida e inserta entries fila por fila
//    5. Actualiza import_job con resultado final
//
//  Soporta:
//    - .xlsx / .xls (Excel)
//    - .csv (comma-separated)
//    - Primera fila = headers → se usan como keys del data JSONB
// ═══════════════════════════════════════════════════════════════
import XLSX from 'xlsx';
import { query, transaction } from '../db/pool.js';
import { NotFoundError, BadRequestError } from '../utils/errors.js';
import { assertSectorAllowed } from './plan.service.js';

/**
 * Procesa un archivo importado y crea entries en el módulo.
 *
 * @param {string} orgId
 * @param {string} moduleName
 * @param {object} opts
 * @param {Buffer} opts.buffer       - contenido del archivo
 * @param {string} opts.filename     - nombre original
 * @param {string} opts.sourceType   - 'excel' | 'csv'
 * @param {string} opts.userId
 * @param {string} [opts.sheetName]  - nombre de la hoja (default: primera)
 * @returns {{ jobId, imported, failed, errors }}
 */
export async function processImport(orgId, moduleName, {
  buffer,
  filename,
  sourceType,
  userId,
  sheetName,
}) {
  // ── 1. Resolver módulo (+ gating de sector por plan) ────────
  const modResult = await query(
    'SELECT id, name, sector FROM modules WHERE org_id = $1 AND name = $2 AND is_active = TRUE',
    [orgId, moduleName],
  );
  if (modResult.rowCount === 0) {
    throw new NotFoundError(`Module not found: ${moduleName}`, 'MODULE_NOT_FOUND');
  }
  const mod = modResult.rows[0];
  await assertSectorAllowed(orgId, mod.sector);

  // ── 2. Crear import_job ─────────────────────────────────────
  const jobResult = await query(`
    INSERT INTO import_jobs (org_id, user_id, module_id, status, source_type, raw_input)
    VALUES ($1, $2, $3, 'processing', $4, $5)
    RETURNING id
  `, [orgId, userId, mod.id, sourceType, filename]);

  const jobId = jobResult.rows[0].id;

  try {
    // ── 3. Parsear archivo ────────────────────────────────────
    const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: true });

    const sheet = sheetName
      ? workbook.Sheets[sheetName]
      : workbook.Sheets[workbook.SheetNames[0]];

    if (!sheet) {
      throw new BadRequestError(
        sheetName ? `Sheet "${sheetName}" not found` : 'File contains no sheets',
        'EMPTY_FILE',
      );
    }

    // Convertir a array de objetos (primera fila = headers)
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

    if (rows.length === 0) {
      await finishJob(jobId, { status: 'complete', imported: 0, failed: 0, result: { message: 'File is empty' } });
      return { jobId, imported: 0, failed: 0, errors: [] };
    }

    // ── 4. Insertar entries ───────────────────────────────────
    let imported = 0;
    let failed = 0;
    const errors = [];

    await transaction(async (client) => {
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];

        try {
          // Limpiar: quitar keys vacíos, convertir tipos
          const data = {};
          for (const [key, val] of Object.entries(row)) {
            const cleanKey = String(key).trim();
            if (!cleanKey || cleanKey.startsWith('__')) continue;

            if (val instanceof Date) {
              data[cleanKey] = val.toISOString().slice(0, 10);
            } else if (val !== '' && val !== null && val !== undefined) {
              data[cleanKey] = val;
            }
          }

          if (Object.keys(data).length === 0) {
            failed++;
            errors.push({ row: i + 2, error: 'Empty row (no valid data)' });
            continue;
          }

          await client.query(`
            INSERT INTO module_entries (org_id, module_id, data, created_by, updated_by)
            VALUES ($1, $2, $3, $4, $4)
          `, [orgId, mod.id, data, userId]);

          imported++;
        } catch (err) {
          failed++;
          errors.push({ row: i + 2, error: err.message });
        }
      }

      // Audit log
      if (imported > 0) {
        await client.query(`
          INSERT INTO audit_log (org_id, user_id, action, entity_type, diff)
          VALUES ($1, $2, 'import', 'module_entry', $3)
        `, [orgId, userId, {
          module: mod.name,
          moduleId: mod.id,
          imported,
          failed,
          filename,
          jobId,
        }]);
      }
    });

    // ── 5. Finalizar job ──────────────────────────────────────
    await finishJob(jobId, {
      status: 'complete',
      imported,
      failed,
      result: {
        totalRows: rows.length,
        headers: Object.keys(rows[0] || {}),
        errors: errors.slice(0, 50), // Max 50 errores en el resultado
      },
    });

    return { jobId, imported, failed, errors: errors.slice(0, 50) };
  } catch (err) {
    // Error global — marcar job como failed
    await finishJob(jobId, {
      status: 'failed',
      imported: 0,
      failed: 0,
      error: err.message,
    });
    throw err;
  }
}

/**
 * Lista import jobs del org (con paginación).
 */
export async function listImportJobs(orgId, { limit = 20, offset = 0 } = {}) {
  const result = await query(`
    SELECT
      ij.id, ij.status, ij.source_type, ij.raw_input AS filename,
      ij.rows_imported, ij.rows_failed, ij.result, ij.error_message,
      ij.created_at, ij.completed_at,
      m.name AS module_name,
      u.name AS user_name
    FROM import_jobs ij
    LEFT JOIN modules m ON m.id = ij.module_id
    LEFT JOIN users u ON u.id = ij.user_id
    WHERE ij.org_id = $1
    ORDER BY ij.created_at DESC
    LIMIT $2 OFFSET $3
  `, [orgId, limit, offset]);

  return { jobs: result.rows };
}

/**
 * Detalle de un import job.
 */
export async function getImportJob(orgId, jobId) {
  const result = await query(`
    SELECT
      ij.*, m.name AS module_name, u.name AS user_name
    FROM import_jobs ij
    LEFT JOIN modules m ON m.id = ij.module_id
    LEFT JOIN users u ON u.id = ij.user_id
    WHERE ij.org_id = $1 AND ij.id = $2
  `, [orgId, jobId]);

  if (result.rowCount === 0) {
    throw new NotFoundError('Import job not found', 'IMPORT_NOT_FOUND');
  }

  return result.rows[0];
}

// ─── Internal ───────────────────────────────────────────────

async function finishJob(jobId, { status, imported, failed, result, error }) {
  await query(`
    UPDATE import_jobs
    SET status = $1,
        rows_imported = $2,
        rows_failed = $3,
        result = $4,
        error_message = $5,
        completed_at = NOW()
    WHERE id = $6
  `, [status, imported || 0, failed || 0, result || null, error || null, jobId]);
}
