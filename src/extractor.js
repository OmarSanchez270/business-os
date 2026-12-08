// ═══════════════════════════════════════════════════════════════
//  MOTOR DE EXTRACCIÓN INTELIGENTE — Business OS
//  Extrae valores de texto libre y los mapea a campos del portal.
//  Regla principal: si no encuentra un valor, devuelve null. NUNCA inventa.
// ═══════════════════════════════════════════════════════════════

// Diccionario de sinónimos por campo — cómo los usuarios podrían referirse a cada métrica
// Exportado para auto-mapeo de columnas Excel
export const FIELD_SYNONYMS = {
  // Dashboard Global
  capitalRecuperado: ['capital recuperado', 'capital', 'recuperado', 'recovered capital'],
  saludOperativa: ['salud operativa', 'salud', 'health', 'operativa', 'salud del sistema'],

  // Gestión de Personal — Talentos
  gpColaboradores: ['colaboradores', 'empleados', 'headcount', 'personal', 'trabajadores', 'equipo', 'plantilla', 'nómina'],
  gpDesempeno: ['desempeño', 'desempeño promedio', 'performance', 'rendimiento', 'evaluación'],
  gpRiesgoFuga: ['riesgo de fuga', 'fuga', 'rotación', 'turnover', 'flight risk', 'riesgo'],
  gpBrechasSkills: ['brechas', 'brechas de skills', 'skills gap', 'competencias', 'habilidades'],

  // Gestión de Personal — Asistencias
  gpTasaAsistencia: ['asistencia', 'tasa de asistencia', 'attendance', 'presencia'],
  gpPuntualidad: ['puntualidad', 'punctuality', 'llegada a tiempo'],
  gpHorasExtra: ['horas extra', 'overtime', 'horas extras', 'sobretiempo'],
  gpIncidencias: ['incidencias', 'incidents', 'faltas', 'ausencias'],

  // Gestión de Personal — Preferencias
  gpEnps: ['enps', 'e-nps', 'net promoter', 'nps empleados'],
  gpEngagement: ['engagement', 'compromiso', 'involucramiento'],
  gpSatisfaccion: ['satisfacción', 'satisfaccion', 'satisfaction', 'satisfacción laboral'],
  gpUltimaEncuesta: ['última encuesta', 'encuesta pulso', 'pulse', 'última pulse'],

  // Contabilidad — Resumen Ejecutivo
  ctIngresos: ['ingresos', 'ingresos totales', 'revenue', 'ventas', 'facturación', 'facturacion', 'income', 'ventas totales'],
  ctMargenEbitda: ['margen ebitda', 'ebitda', 'margen', 'margin', 'ebitda margin'],
  ctFlujoCaja: ['flujo de caja', 'flujo', 'cash flow', 'free cash flow', 'flujo libre', 'flujo de caja libre'],
  ctDso: ['dso', 'días de cobro', 'dias de cobro', 'days sales outstanding', 'cobro', 'cobranza'],

  // Contabilidad — P&L
  ctIngresosOp: ['ingresos operativos', 'ingresos operacionales', 'operating revenue', 'ingresos op'],
  ctCogs: ['costo de ventas', 'cogs', 'cost of goods', 'costo ventas', 'costos de venta'],
  ctMargenBruto: ['margen bruto', 'gross margin', 'utilidad bruta', 'ganancia bruta'],
  ctOpex: ['gastos operativos', 'opex', 'operating expenses', 'gastos op', 'gastos de operación'],
  ctEbitda: ['ebitda', 'utilidad operativa'],
  ctUtilidadNeta: ['utilidad neta', 'net income', 'ganancia neta', 'resultado neto', 'utilidad'],

  // Contabilidad — Balance General
  ctActivos: ['activos', 'total activos', 'total assets', 'assets'],
  ctPasivos: ['pasivos', 'total pasivos', 'liabilities', 'deuda total'],
  ctPatrimonio: ['patrimonio', 'patrimonio neto', 'equity', 'capital contable', 'net worth'],
  ctCapitalTrabajo: ['capital de trabajo', 'working capital', 'capital trabajo'],

  // Contabilidad — Flujo de Caja
  ctFlujoOp: ['flujo operativo', 'operating cash flow', 'flujo de operaciones'],
  ctFlujoInversion: ['flujo de inversión', 'flujo inversión', 'investing', 'capex', 'inversión'],
  ctFlujoFinanciero: ['flujo financiero', 'financing', 'flujo de financiamiento'],

  // Contabilidad — Deuda
  ctWacc: ['wacc', 'costo promedio ponderado', 'weighted average cost', 'costo de capital'],

  // Marketing — Campañas
  mkInversion: ['inversión total', 'inversión', 'investment', 'presupuesto marketing', 'budget', 'gasto marketing', 'inversión marketing'],
  mkLeads: ['leads', 'leads generados', 'prospectos', 'contactos', 'oportunidades'],
  mkCpa: ['cpa', 'costo por adquisición', 'cost per acquisition', 'costo por lead', 'costo adquisición'],
  mkRoas: ['roas', 'return on ad spend', 'retorno publicitario', 'retorno ads'],

  // Marketing — Performance Ads
  mkGastoAds: ['gasto ads', 'gasto en ads', 'ad spend', 'gasto publicitario', 'gasto en publicidad'],
  mkImpresiones: ['impresiones', 'impressions', 'vistas', 'alcance', 'reach'],

  // Infra Web — Activos
  iwActivos: ['activos digitales', 'activos web', 'sitios', 'aplicaciones', 'apps'],
  iwUptime: ['uptime', 'disponibilidad', 'availability', 'uptime promedio'],
  iwRequests: ['requests', 'solicitudes', 'peticiones', 'requests/24h', 'tráfico'],
  iwErrores: ['errores', 'errors', 'fallos', 'error count'],

  // Infra Web — Servidores
  iwServidores: ['servidores', 'servers', 'instancias', 'nodos'],
  iwCostoMensual: ['costo mensual', 'costo cloud', 'cloud cost', 'monthly cost', 'costo servidores'],
  iwCpuProm: ['cpu', 'cpu promedio', 'procesador', 'avg cpu', 'uso cpu'],
  iwAlertas: ['alertas', 'alerts', 'warnings', 'avisos'],

  // Infra Web — Monitoreo
  iwUptimeGlobal: ['uptime global', 'global uptime', 'disponibilidad global'],
  iwLatencia: ['latencia', 'latency', 'p95', 'response time', 'tiempo de respuesta'],
  iwErrorRate: ['error rate', 'tasa de error', 'tasa error', 'failure rate'],
  iwIncidentes: ['incidentes', 'incidents', 'caídas', 'outages', 'downtime'],

  // Infra Web — Costos
  iwCostoTotal: ['costo total', 'total cost', 'gasto total', 'costo total mes'],
  iwCostoRequest: ['costo por request', 'cost per request', 'costo unitario'],
  iwTendencia: ['tendencia', 'trend', 'variación', 'tendencia costos'],
  iwAhorroYtd: ['ahorro', 'savings', 'ahorro ytd', 'optimización', 'ahorro acumulado'],

  // --- Gestión de Talentos (datos individuales) ---
  name: ['nombre', 'name', 'empleado', 'colaborador', 'nombre completo'],
  role: ['puesto', 'role', 'cargo', 'posición', 'position'],
  department: ['departamento', 'department', 'área', 'area', 'división'],
  score: ['score', 'puntaje', 'calificación', 'evaluación', 'rating', 'desempeño'],
  flightRisk: ['riesgo', 'flight risk', 'riesgo de fuga', 'risk'],
  tenure: ['antigüedad', 'tenure', 'tiempo en empresa', 'experiencia'],

  // --- Quejas y Solicitudes ---
  type: ['tipo', 'type', 'categoría tipo'],
  employee: ['empleado', 'employee', 'nombre', 'solicitante', 'reporta'],
  title: ['título', 'title', 'asunto', 'subject', 'motivo'],
  description: ['descripción', 'description', 'detalle', 'resumen', 'explicación'],
  priority: ['prioridad', 'priority', 'urgencia', 'nivel'],
  category: ['categoría', 'category', 'área', 'departamento destino'],
  status: ['estado', 'status', 'estatus', 'situación'],
  assignedTo: ['asignado', 'assigned', 'responsable', 'encargado', 'a cargo de'],
};

// Patrones regex para extraer valores por tipo
const VALUE_PATTERNS = {
  // Moneda: $16.2M, $5,420,000, $990, -$150k, +$500k
  currency: /[+-]?\$[\d,]+(?:\.\d+)?(?:\s*(?:M|k|K|mil|millones|MXN|USD|pesos))?/gi,
  // Porcentaje: 86%, 28.5%, +2.4%, -1.2%, 0.018%
  percentage: /[+-]?\d+(?:\.\d+)?%/gi,
  // Números con sufijo: 144.6k, 5.4M, 55.7hrs, 38 días, 12d
  numberWithSuffix: /\d+(?:\.\d+)?\s?(?:k|K|M|ms|d|hrs?|días|dias|min|x)\b/gi,
  // Números simples: 42, 8, 2, 409
  plainNumber: /\b\d+(?:\.\d+)?\b/g,
};

/**
 * Normaliza texto para comparación (minúsculas, sin acentos, sin puntuación extra)
 */
function normalize(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\w\s$%+\-.,:;/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Busca un valor cercano a una mención de un sinónimo en el texto.
 * Retorna el valor más cercano al sinónimo encontrado.
 */
function findValueNearLabel(normalizedText, originalText, synonyms, fieldType) {
  let bestMatch = null;
  let bestDistance = Infinity;
  let bestSynonym = null;

  for (const synonym of synonyms) {
    const normSynonym = normalize(synonym);
    const idx = normalizedText.indexOf(normSynonym);
    if (idx === -1) continue;

    // Extraer un fragmento alrededor del sinónimo (60 chars después — ventana corta para evitar capturar valores de campos adyacentes)
    const snippetStart = Math.max(0, idx - 10);
    const snippetEnd = Math.min(originalText.length, idx + normSynonym.length + 60);
    const snippet = originalText.substring(snippetStart, snippetEnd);

    // Buscar valores en el snippet, en orden de especificidad
    let found = null;
    const afterLabel = snippet.substring(snippet.toLowerCase().indexOf(normalize(synonym)) + normSynonym.length);

    // Intentar patrones en orden según el tipo de campo
    const currencyMatch = afterLabel.match(VALUE_PATTERNS.currency);
    const pctMatch = afterLabel.match(VALUE_PATTERNS.percentage);
    const suffixMatch = afterLabel.match(VALUE_PATTERNS.numberWithSuffix);
    const plainMatch = afterLabel.match(VALUE_PATTERNS.plainNumber);

    // Determinar qué tipo de valor espera el campo
    const expectsPercent = fieldType === 'percentage' || fieldType === 'range';
    const expectsCurrency = fieldType === 'currency';
    const expectsSuffix = fieldType === 'suffix';

    // Elegir el match más relevante según lo que el campo espera
    if (expectsPercent && pctMatch) {
      found = pctMatch[0].trim();
    } else if (expectsCurrency && currencyMatch) {
      found = currencyMatch[0].trim();
    } else if (expectsSuffix && suffixMatch) {
      found = suffixMatch[0].trim();
    } else if (currencyMatch) {
      found = currencyMatch[0].trim();
    } else if (pctMatch) {
      found = pctMatch[0].trim();
    } else if (suffixMatch) {
      found = suffixMatch[0].trim();
    } else if (plainMatch) {
      found = plainMatch[0].trim();
    }

    if (found) {
      const distance = idx;
      if (distance < bestDistance) {
        bestDistance = distance;
        bestMatch = found;
        bestSynonym = synonym;
      }
    }
  }

  return bestMatch ? { value: bestMatch, synonym: bestSynonym } : null;
}

/**
 * Extrae datos de texto libre y los mapea a los campos del módulo.
 *
 * @param {string} rawText - Texto libre del usuario
 * @param {Array} moduleFields - Array de { key, label, type } del moduleFieldConfigs
 * @returns {Array} - Array de { key, label, value, confidence, source }
 */
export function extractFromText(rawText, moduleFields) {
  if (!rawText || !moduleFields || moduleFields.length === 0) return [];

  const normalizedText = normalize(rawText);
  const results = [];

  for (const field of moduleFields) {
    const synonyms = FIELD_SYNONYMS[field.key] || [normalize(field.label)];
    // Agregar el label como sinónimo adicional siempre
    const allSynonyms = [...new Set([...synonyms, normalize(field.label)])];

    // Determinar qué tipo de valor espera este campo
    let fieldType = field.type;
    if (field.type === 'text' && field.placeholder?.startsWith('$')) fieldType = 'currency';
    else if (field.label.includes('%') || field.label.includes('porcentaje') || field.label.includes('Porcentaje')) fieldType = 'percentage';
    else if (field.label.includes('DSO') || field.label.includes('Días') || field.label.includes('días')) fieldType = 'suffix';
    const match = findValueNearLabel(normalizedText, rawText, allSynonyms, fieldType);

    if (match) {
      // Determinar confianza
      const exactLabelMatch = allSynonyms.some(s =>
        normalize(s) === normalize(field.label) && normalizedText.includes(normalize(s))
      );
      const confidence = exactLabelMatch ? 'high' : 'medium';

      // Encontrar el fragmento original del texto como fuente
      const normSyn = normalize(match.synonym);
      const sourceIdx = normalizedText.indexOf(normSyn);
      const sourceSnippet = rawText.substring(
        Math.max(0, sourceIdx),
        Math.min(rawText.length, sourceIdx + match.synonym.length + match.value.length + 20)
      ).trim();

      results.push({
        key: field.key,
        label: field.label,
        value: match.value,
        confidence,
        source: sourceSnippet.length > 80 ? sourceSnippet.substring(0, 77) + '...' : sourceSnippet,
      });
    } else {
      results.push({
        key: field.key,
        label: field.label,
        value: null,
        confidence: null,
        source: null,
      });
    }
  }

  return results;
}

/**
 * Auto-detecta a qué módulo KPI pertenece un texto libre.
 * Busca coincidencias de sinónimos para cada config KPI.
 *
 * @param {string} rawText - Texto libre
 * @param {Object} moduleFieldConfigs - El objeto completo de configuraciones
 * @returns {{ moduleName: string, confidence: number, matches: number }[]}
 */
export function detectModule(rawText, moduleFieldConfigs) {
  if (!rawText || !moduleFieldConfigs) return [];

  const normalizedText = normalize(rawText);
  const scores = [];

  for (const [moduleName, config] of Object.entries(moduleFieldConfigs)) {
    let matches = 0;
    const totalFields = config.fields.length;

    for (const field of config.fields) {
      const synonyms = FIELD_SYNONYMS[field.key] || [normalize(field.label)];
      const allSynonyms = [...new Set([...synonyms, normalize(field.label)])];

      for (const syn of allSynonyms) {
        if (normalizedText.includes(normalize(syn))) {
          matches++;
          break; // Contar max 1 match por campo
        }
      }
    }

    if (matches > 0) {
      scores.push({
        moduleName,
        confidence: Math.round((matches / totalFields) * 100),
        matches,
      });
    }
  }

  // Ordenar por matches descendente
  scores.sort((a, b) => b.matches - a.matches || b.confidence - a.confidence);
  return scores;
}

/**
 * Parsea texto en formato CSV/TSV y lo convierte a texto key:value para extracción.
 * Detecta automáticamente el separador (, ; \t |).
 * Soporta formatos:
 *   - Header row + data rows
 *   - Key:Value pairs (2 columnas)
 *   - Single column with labels
 *
 * @param {string} rawText - Texto que podría ser CSV/TSV
 * @returns {{ isTabular: boolean, converted: string, records: number }}
 */
export function parseTabularText(rawText) {
  if (!rawText || rawText.trim().length === 0) return { isTabular: false, converted: rawText, records: 0 };

  const lines = rawText.trim().split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length < 2) return { isTabular: false, converted: rawText, records: 0 };

  // Detectar separador: tab, ;, |, o coma
  const separators = ['\t', ';', '|', ','];
  let bestSep = null;
  let bestConsistency = 0;

  for (const sep of separators) {
    const counts = lines.map(l => l.split(sep).length);
    const firstCount = counts[0];
    if (firstCount < 2) continue; // Necesita al menos 2 columnas
    const consistent = counts.filter(c => c === firstCount).length;
    const consistency = consistent / lines.length;
    if (consistency > bestConsistency && consistency >= 0.7) {
      bestConsistency = consistency;
      bestSep = sep;
    }
  }

  if (!bestSep) return { isTabular: false, converted: rawText, records: 0 };

  // Parsear como tabla
  const rows = lines.map(l => l.split(bestSep).map(cell => cell.trim()));
  const colCount = rows[0].length;

  // Caso 1: Exactamente 2 columnas → formato key:value
  if (colCount === 2) {
    const pairs = rows.map(r => `${r[0]}: ${r[1]}`).join('\n');
    return { isTabular: true, converted: pairs, records: rows.length };
  }

  // Caso 2: Header + data rows → convertir a texto descriptivo
  const headers = rows[0];
  const dataRows = rows.slice(1);

  // Verificar si la primera fila parece ser headers (no numérica)
  const firstRowHasNumbers = headers.some(h => /^\$?\d/.test(h));
  if (firstRowHasNumbers) {
    // No hay headers, tratar todo como datos de 2 columnas si posible
    const pairs = rows.map(r => r.join(': ')).join('\n');
    return { isTabular: true, converted: pairs, records: rows.length };
  }

  // Convertir cada fila de datos a formato legible
  const converted = dataRows.map(row => {
    return headers.map((h, i) => `${h}: ${row[i] || ''}`).join(', ');
  }).join('\n');

  return { isTabular: true, converted, records: dataRows.length };
}

/**
 * Detecta si el texto es un formato especial y lo pre-procesa.
 * Soporta: CSV/TSV, JSON simple, key=value, key: value
 *
 * @param {string} rawText
 * @returns {string} - Texto normalizado para extracción
 */
export function preprocessInput(rawText) {
  if (!rawText) return rawText;

  // 1. Intentar CSV/TSV
  const tabular = parseTabularText(rawText);
  if (tabular.isTabular) return tabular.converted;

  // 2. Intentar JSON simple
  try {
    const trimmed = rawText.trim();
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      const obj = JSON.parse(trimmed);
      if (typeof obj === 'object' && !Array.isArray(obj)) {
        return Object.entries(obj).map(([k, v]) => `${k}: ${v}`).join('\n');
      }
    }
  } catch (e) { /* no es JSON, continuar */ }

  // 3. Detectar formato key=value
  const kvLines = rawText.trim().split(/\r?\n/);
  const kvPattern = /^[^=]+=.+$/;
  const kvMatches = kvLines.filter(l => kvPattern.test(l.trim())).length;
  if (kvMatches > kvLines.length * 0.5 && kvMatches >= 2) {
    return kvLines.map(l => l.replace('=', ': ')).join('\n');
  }

  // 4. Retornar tal cual
  return rawText;
}

/**
 * Valida un valor extraído contra las restricciones del campo.
 *
 * @param {*} value - Valor extraído
 * @param {Object} field - Definición del campo { type, min, max, options }
 * @returns {{ valid: boolean, warning: string|null }}
 */
export function validateExtractedValue(value, field) {
  if (value === null || value === undefined || value === '') {
    return { valid: true, warning: null }; // Vacío es válido (no se actualizará)
  }

  if (field.type === 'number' || field.type === 'range') {
    const num = parseFloat(String(value).replace(/[^0-9.\-]/g, ''));
    if (isNaN(num)) return { valid: false, warning: 'No es un número válido' };
    if (field.min !== undefined && num < field.min) return { valid: false, warning: `Mínimo: ${field.min}` };
    if (field.max !== undefined && num > field.max) return { valid: false, warning: `Máximo: ${field.max}` };
  }

  if (field.type === 'select' && field.options) {
    const normValue = normalize(String(value));
    const match = field.options.find(o => normalize(o) === normValue);
    if (!match) return { valid: true, warning: `No coincide con opciones: ${field.options.join(', ')}` };
  }

  return { valid: true, warning: null };
}

/**
 * Parsea un archivo Excel (.xlsx/.xls) desde un ArrayBuffer.
 * Retorna info de hojas y datos de la hoja seleccionada.
 *
 * @param {ArrayBuffer} buffer - Contenido del archivo
 * @param {string} [sheetName] - Nombre de hoja a usar (default: primera)
 * @returns {{ sheets: string[], activeSheet: string, headers: string[], rows: string[][], preview: string }}
 */
export async function parseExcelBuffer(buffer, sheetName) {
  // Importar xlsx dinámicamente
  const XLSX = await import('xlsx');

  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheets = workbook.SheetNames;
  const active = sheetName && sheets.includes(sheetName) ? sheetName : sheets[0];
  const worksheet = workbook.Sheets[active];

  // Convertir a array de arrays
  const raw = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
  if (!raw || raw.length === 0) {
    return { sheets, activeSheet: active, headers: [], rows: [], preview: '' };
  }

  // Detectar si la primera fila son headers
  const firstRow = raw[0].map(c => String(c).trim());
  const hasNumbers = firstRow.some(h => /^\$?\d/.test(h));

  let headers, dataRows;
  if (hasNumbers || firstRow.length <= 1) {
    // Sin headers claros
    headers = firstRow.map((_, i) => `Columna ${i + 1}`);
    dataRows = raw.map(r => r.map(c => String(c).trim()));
  } else {
    headers = firstRow;
    dataRows = raw.slice(1).map(r => r.map(c => String(c).trim()));
  }

  // Filtrar filas completamente vacías
  const rows = dataRows.filter(r => r.some(c => c !== ''));

  // Generar preview como texto key:value
  let preview;
  if (headers.length === 2 && !hasNumbers) {
    // 2 columnas → key: value
    preview = rows.map(r => `${r[0]}: ${r[1]}`).join('\n');
  } else {
    // Multi-columna → header: value por fila
    preview = rows.map(row =>
      headers.map((h, i) => `${h}: ${row[i] || ''}`).join(', ')
    ).join('\n');
  }

  return { sheets, activeSheet: active, headers, rows, preview };
}
