// ═══════════════════════════════════════════════════════════════
//  EXPORT SERVICE — Genera XLSX y PDF con datos de la org
//
//  Flujo:
//    1. Recibe orgId + filtros (sector, modules, period)
//    2. Carga módulos, entries, KPIs desde la DB
//    3. Genera un archivo Excel o PDF en-memoria (stream)
//    4. Devuelve el stream para que la ruta lo envíe al cliente
// ═══════════════════════════════════════════════════════════════
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { query } from '../db/pool.js';
import { allowedSectors } from './plan.service.js';

// ───── Helpers ──────────────────────────────────────────────

/**
 * Carga módulos + entries + kpis de la org con filtros opcionales.
 * Solo incluye módulos de sectores habilitados por el plan de la org.
 */
async function loadOrgData(orgId, { sector, moduleNames } = {}) {
  const planSectors = await allowedSectors(orgId);
  let modulesSql = `
    SELECT id, sector, name FROM modules
    WHERE org_id = $1 AND is_active = TRUE AND sector = ANY($2)
  `;
  const params = [orgId, planSectors];
  let idx = 3;

  if (sector) {
    modulesSql += ` AND sector = $${idx++}`;
    params.push(sector);
  }
  modulesSql += ' ORDER BY sector, name';

  const modulesResult = await query(modulesSql, params);
  let mods = modulesResult.rows;

  // Filtro opcional por nombre de módulo
  if (moduleNames?.length) {
    const nameSet = new Set(moduleNames);
    mods = mods.filter((m) => nameSet.has(m.name));
  }

  // Cargar entries y kpis por módulo
  const moduleData = [];
  for (const mod of mods) {
    const [entriesResult, kpisResult] = await Promise.all([
      query(`
        SELECT id, data, created_at
        FROM module_entries
        WHERE org_id = $1 AND module_id = $2 AND deleted_at IS NULL
        ORDER BY created_at DESC
        LIMIT 200
      `, [orgId, mod.id]),
      query(`
        SELECT period, values, generated_at
        FROM kpi_snapshots
        WHERE org_id = $1 AND module_id = $2
        ORDER BY generated_at DESC NULLS LAST
        LIMIT 1
      `, [orgId, mod.id]),
    ]);

    moduleData.push({
      module: mod,
      entries: entriesResult.rows,
      kpis: kpisResult.rows[0] || null,
    });
  }

  // Org info
  const orgResult = await query('SELECT name, slug, rfc FROM orgs WHERE id = $1', [orgId]);
  const org = orgResult.rows[0] || { name: 'Sin nombre', slug: '', rfc: '' };

  return { org, moduleData };
}

// ───── Excel export ─────────────────────────────────────────

/**
 * Genera un XLSX con una pestaña por módulo.
 * Devuelve un Buffer.
 */
export async function generateExcel(orgId, options = {}) {
  const { org, moduleData } = await loadOrgData(orgId, options);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Business OS';
  workbook.created = new Date();

  // Pestaña de resumen
  const summarySheet = workbook.addWorksheet('Resumen');
  summarySheet.columns = [
    { header: 'Campo', key: 'field', width: 25 },
    { header: 'Valor', key: 'value', width: 40 },
  ];
  summarySheet.addRow({ field: 'Organización', value: org.name });
  summarySheet.addRow({ field: 'RFC', value: org.rfc || 'N/A' });
  summarySheet.addRow({ field: 'Fecha de exportación', value: new Date().toISOString() });
  summarySheet.addRow({ field: 'Módulos incluidos', value: moduleData.length });
  summarySheet.addRow({ field: 'Sector', value: options.sector || 'Todos' });

  // Estilos del header
  summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  summarySheet.getRow(1).fill = {
    type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF007BFF' },
  };

  for (const { module: mod, entries, kpis } of moduleData) {
    // Nombre de pestaña limpio (max 31 chars, sin chars inválidos)
    const sheetName = mod.name.replace(/[\\/*?[\]:]/g, '').slice(0, 31);
    const sheet = workbook.addWorksheet(sheetName);

    // ── KPIs ──
    if (kpis?.values && Object.keys(kpis.values).length > 0) {
      sheet.addRow(['═══ KPIs ═══']).font = { bold: true, size: 12 };
      sheet.addRow(['Indicador', 'Valor']).font = { bold: true };
      for (const [key, val] of Object.entries(kpis.values)) {
        sheet.addRow([key, String(val ?? '')]);
      }
      sheet.addRow([]); // spacer
    }

    // ── Entries ──
    if (entries.length > 0) {
      sheet.addRow([`═══ Registros (${entries.length}) ═══`]).font = { bold: true, size: 12 };

      // Discover all data keys across entries
      const allKeys = new Set();
      for (const entry of entries) {
        if (entry.data && typeof entry.data === 'object') {
          Object.keys(entry.data).forEach((k) => allKeys.add(k));
        }
      }
      const keys = Array.from(allKeys);

      // Header row
      const headerRow = sheet.addRow(['#', 'Creado', ...keys]);
      headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      headerRow.fill = {
        type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF28A745' },
      };

      // Data rows
      entries.forEach((entry, i) => {
        const created = entry.created_at
          ? new Date(entry.created_at).toLocaleDateString('es-MX')
          : '';
        const values = keys.map((k) => {
          const v = entry.data?.[k];
          return v == null ? '' : String(v);
        });
        sheet.addRow([i + 1, created, ...values]);
      });

      // Auto-fit columns (approximate)
      sheet.columns.forEach((col) => {
        let maxLen = 10;
        col.eachCell?.({ includeEmpty: false }, (cell) => {
          const len = String(cell.value || '').length;
          if (len > maxLen) maxLen = Math.min(len, 50);
        });
        col.width = maxLen + 2;
      });
    }

    if (entries.length === 0 && !kpis) {
      sheet.addRow(['Sin datos para este módulo']);
    }
  }

  return await workbook.xlsx.writeBuffer();
}

// ───── PDF export ───────────────────────────────────────────

/**
 * Genera un PDF con resumen de la org.
 * Devuelve un Promise<Buffer>.
 */
export async function generatePDF(orgId, options = {}) {
  const { org, moduleData } = await loadOrgData(orgId, options);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'LETTER', margin: 50 });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // ── Header ──
    doc.fontSize(20).font('Helvetica-Bold').text('Business OS', { align: 'center' });
    doc.fontSize(14).font('Helvetica').text(org.name, { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor('#666666')
      .text(`RFC: ${org.rfc || 'N/A'}  •  Exportado: ${new Date().toLocaleDateString('es-MX')}`, { align: 'center' });
    doc.moveDown(1);

    // Línea separadora
    doc.strokeColor('#007BFF').lineWidth(2)
      .moveTo(50, doc.y).lineTo(562, doc.y).stroke();
    doc.moveDown(1);

    for (const { module: mod, entries, kpis } of moduleData) {
      // Verificar que queda espacio en la página
      if (doc.y > 650) doc.addPage();

      // Título del módulo
      doc.fontSize(13).font('Helvetica-Bold').fillColor('#333333')
        .text(`${mod.sector.toUpperCase()} › ${mod.name}`);
      doc.moveDown(0.3);

      // KPIs
      if (kpis?.values && Object.keys(kpis.values).length > 0) {
        doc.fontSize(9).font('Helvetica-Bold').fillColor('#007BFF').text('KPIs:');
        doc.font('Helvetica').fillColor('#333333');
        const kpiEntries = Object.entries(kpis.values);
        for (let i = 0; i < kpiEntries.length; i += 2) {
          const left = `${kpiEntries[i][0]}: ${kpiEntries[i][1]}`;
          const right = kpiEntries[i + 1]
            ? `${kpiEntries[i + 1][0]}: ${kpiEntries[i + 1][1]}`
            : '';
          doc.fontSize(9).text(`  ${left}`, 60, doc.y, { continued: !!right, width: 230 });
          if (right) doc.text(`  ${right}`, { width: 230 });
          else doc.text('');
        }
      }

      // Entry count
      doc.fontSize(9).font('Helvetica').fillColor('#666666')
        .text(`Registros: ${entries.length}`);

      // Simple table of first 10 entries
      if (entries.length > 0) {
        const sample = entries.slice(0, 10);
        const allKeys = new Set();
        sample.forEach((e) => {
          if (e.data) Object.keys(e.data).forEach((k) => allKeys.add(k));
        });
        const keys = Array.from(allKeys).slice(0, 5); // Max 5 columnas

        if (keys.length > 0) {
          const colWidth = Math.min(100, (512 - 50) / keys.length);
          doc.moveDown(0.3);

          // Header
          doc.fontSize(8).font('Helvetica-Bold').fillColor('#FFFFFF');
          const tableY = doc.y;
          doc.rect(50, tableY, keys.length * colWidth, 14).fill('#28A745');
          keys.forEach((k, i) => {
            doc.fillColor('#FFFFFF')
              .text(k.slice(0, 15), 52 + i * colWidth, tableY + 2, { width: colWidth - 4 });
          });
          doc.y = tableY + 16;

          // Rows
          doc.font('Helvetica').fillColor('#333333');
          for (const entry of sample) {
            if (doc.y > 700) { doc.addPage(); }
            const rowY = doc.y;
            const isEven = sample.indexOf(entry) % 2 === 0;
            if (isEven) {
              doc.rect(50, rowY, keys.length * colWidth, 12).fill('#F8F9FA');
            }
            doc.fillColor('#333333');
            keys.forEach((k, i) => {
              const val = String(entry.data?.[k] ?? '').slice(0, 20);
              doc.text(val, 52 + i * colWidth, rowY + 2, { width: colWidth - 4 });
            });
            doc.y = rowY + 14;
          }

          if (entries.length > 10) {
            doc.fontSize(8).fillColor('#999999')
              .text(`  ... y ${entries.length - 10} registros más`, 60);
          }
        }
      }

      doc.moveDown(0.8);

      // Línea separadora entre módulos
      doc.strokeColor('#E0E0E0').lineWidth(0.5)
        .moveTo(50, doc.y).lineTo(562, doc.y).stroke();
      doc.moveDown(0.5);
    }

    // Footer
    doc.moveDown(1);
    doc.fontSize(8).fillColor('#999999')
      .text('Generado por Business OS — bizos.app', { align: 'center' });

    doc.end();
  });
}
