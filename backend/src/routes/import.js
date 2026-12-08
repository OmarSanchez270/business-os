// ═══════════════════════════════════════════════════════════════
//  IMPORT ROUTES — /orgs/:orgId/import
//
//  POST /              → upload archivo (multipart/form-data)
//  GET  /              → lista import jobs
//  GET  /:jobId        → detalle de un import job
//
//  Form fields:
//    file      - el archivo XLSX/CSV (required)
//    module    - nombre del módulo destino (required)
//    sheetName - nombre de la hoja en Excel (optional)
// ═══════════════════════════════════════════════════════════════
import { z } from 'zod';
import { requireAuth, requireOrgAccess } from '../middleware/auth.js';
import * as importService from '../services/import.service.js';
import { BadRequestError } from '../utils/errors.js';

// Extensiones aceptadas → sourceType
const EXT_MAP = {
  '.xlsx': 'excel', '.xls': 'excel',
  '.csv': 'csv',
};

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB

/**
 * Verifica la firma (magic bytes) del archivo contra su extensión.
 * Evita que renombren un binario malicioso a .xlsx para evadir el filtro.
 *  - .xlsx → ZIP container: 50 4B 03 04 ("PK..")
 *  - .xls  → OLE compound:  D0 CF 11 E0
 *  - .csv  → texto plano, sin firma fija (se omite el check)
 */
function signatureMatchesExt(buffer, ext) {
  if (ext === '.csv') return true;
  if (buffer.length < 4) return false;
  const b = buffer;
  if (ext === '.xlsx') {
    return b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04;
  }
  if (ext === '.xls') {
    return b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0;
  }
  return false;
}

export default async function importRoutes(app) {
  app.addHook('preHandler', requireAuth);
  app.addHook('preHandler', requireOrgAccess);

  // ─── POST /orgs/:orgId/import ──────────────────────────────
  app.post('/', async (request, reply) => {
    const { orgId } = request.params;

    // Parsear multipart
    const data = await request.file();
    if (!data) {
      throw new BadRequestError('No file uploaded', 'NO_FILE');
    }

    const filename = data.filename || 'import';
    const ext = filename.slice(filename.lastIndexOf('.')).toLowerCase();
    const sourceType = EXT_MAP[ext];

    if (!sourceType) {
      throw new BadRequestError(
        `Unsupported file type: ${ext}. Accepted: .xlsx, .xls, .csv`,
        'UNSUPPORTED_TYPE',
      );
    }

    // Leer el archivo a buffer con corte temprano por tamaño:
    // así no acumulamos en memoria un archivo gigante antes de rechazarlo.
    const chunks = [];
    let total = 0;
    for await (const chunk of data.file) {
      total += chunk.length;
      if (total > MAX_FILE_BYTES) {
        throw new BadRequestError('File too large (max 10MB)', 'FILE_TOO_LARGE');
      }
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);

    if (buffer.length === 0) {
      throw new BadRequestError('Empty file', 'EMPTY_FILE');
    }

    // Validar firma del archivo contra la extensión (anti-spoofing)
    if (!signatureMatchesExt(buffer, ext)) {
      throw new BadRequestError(
        `File content does not match its ${ext} extension`,
        'INVALID_FILE_SIGNATURE',
      );
    }

    // Extraer y validar fields del form
    const moduleName = z.string().min(1).max(255).safeParse(
      data.fields?.module?.value,
    );
    if (!moduleName.success) {
      throw new BadRequestError('Field "module" is required (max 255 chars)', 'MISSING_MODULE');
    }
    const sheetName = data.fields?.sheetName?.value
      ? String(data.fields.sheetName.value).slice(0, 255)
      : undefined;

    const result = await importService.processImport(orgId, moduleName.data, {
      buffer,
      filename,
      sourceType,
      userId: request.auth.userId,
      sheetName,
    });

    return reply.status(201).send(result);
  });

  // ─── GET /orgs/:orgId/import ───────────────────────────────
  app.get('/', async (request) => {
    const { orgId } = request.params;
    const { limit = '20', offset = '0' } = request.query;
    const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const safeOffset = Math.max(parseInt(offset, 10) || 0, 0);
    return await importService.listImportJobs(orgId, {
      limit: safeLimit,
      offset: safeOffset,
    });
  });

  // ─── GET /orgs/:orgId/import/:jobId ────────────────────────
  app.get('/:jobId', async (request) => {
    const { orgId, jobId } = request.params;
    return await importService.getImportJob(orgId, jobId);
  });
}
