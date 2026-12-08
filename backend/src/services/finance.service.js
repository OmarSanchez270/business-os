// ═══════════════════════════════════════════════════════════════
//  FINANCE SERVICE — Cálculo automático de KPIs financieros
//
//  Recibe inputs crudos (ingresos, cogs, opex, etc.) y deriva
//  todos los KPIs del dashboard de Contabilidad y Tesorería.
//
//  Inputs aceptados (todos opcionales — null si no se proveen):
//    ingresos           — ventas del período
//    cogs               — costo de ventas
//    opex               — gastos operativos
//    impuestos          — ISR / IVA
//    intereses          — gastos financieros
//    capex              — inversiones en activos fijos
//    cxc                — cuentas por cobrar
//    activoCirculante   — activos de corto plazo
//    pasivoCirculante   — pasivos de corto plazo
//    activos            — total de activos
//    pasivos            — total de pasivos
//    capitalContable    — patrimonio neto
//    flujoOperativo     — flujo de caja operativo
//    flujoInversion     — flujo de inversión
//    flujoFinanciero    — flujo de financiamiento
//
//  Outputs (claves del frontend, listos para mergear en kpiValues):
//    ctIngresos, ctIngresosOp, ctCogs, ctMargenBruto, ctOpex,
//    ctEbitda, ctMargenEbitda, ctUtilidadNeta, ctFlujoCaja,
//    ctDso, ctActivos, ctPasivos, ctPatrimonio, ctCapitalTrabajo,
//    ctFlujoOp, ctFlujoInversion, ctFlujoFinanciero,
//    + métricas adicionales: margenNeto, razonLiquidez, roe
// ═══════════════════════════════════════════════════════════════
import { setKpis } from './module.service.js';
import { BadRequestError } from '../utils/errors.js';

// ───── Parsing ────────────────────────────────────────────────
/**
 * Convierte un input flexible a número.
 * Acepta:
 *   - números directos: 14200000
 *   - strings con formato: "$14,200,000", "14.2M", "14.2K"
 *   - null/undefined → null
 */
export function parseNumber(v) {
  if (v == null || v === '') return null;
  if (typeof v === 'number') return isFinite(v) ? v : null;

  // String: limpiar y detectar sufijos (K/M/B)
  let s = String(v).trim().replace(/[$,\s%]/g, '');

  let multiplier = 1;
  const last = s.slice(-1).toLowerCase();
  if (last === 'k') { multiplier = 1e3; s = s.slice(0, -1); }
  else if (last === 'm') { multiplier = 1e6; s = s.slice(0, -1); }
  else if (last === 'b') { multiplier = 1e9; s = s.slice(0, -1); }
  else if (s.endsWith('d')) { s = s.slice(0, -1); } // "45d" → 45

  const n = parseFloat(s);
  if (!isFinite(n)) return null;
  return n * multiplier;
}

// ───── Formatting ─────────────────────────────────────────────
/**
 * Formatea un número como moneda compacta:
 *   1_234_567 → "$1.2M"
 *   12_345    → "$12.3K"
 *   123       → "$123"
 *   null      → null
 */
function formatMoney(n) {
  if (n == null || !isFinite(n)) return null;
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(1)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
  return `${sign}$${abs.toFixed(0)}`;
}

function formatPercent(n) {
  if (n == null || !isFinite(n)) return null;
  return `${n.toFixed(1)}%`;
}

function formatDays(n) {
  if (n == null || !isFinite(n)) return null;
  return `${Math.round(n)}d`;
}

function formatRatio(n) {
  if (n == null || !isFinite(n)) return null;
  return `${n.toFixed(2)}x`;
}

// ───── Núcleo de cálculo ──────────────────────────────────────
/**
 * Aplica todas las fórmulas a un set de inputs.
 * Devuelve { numbers, formatted } donde:
 *   - numbers: valores numéricos crudos para uso interno
 *   - formatted: strings con formato para el frontend (ctXxx keys)
 */
export function compute(rawInputs = {}) {
  // Parse + default a null
  const i = {
    ingresos: parseNumber(rawInputs.ingresos),
    cogs: parseNumber(rawInputs.cogs),
    opex: parseNumber(rawInputs.opex),
    impuestos: parseNumber(rawInputs.impuestos),
    intereses: parseNumber(rawInputs.intereses),
    capex: parseNumber(rawInputs.capex),
    cxc: parseNumber(rawInputs.cxc),
    activoCirculante: parseNumber(rawInputs.activoCirculante),
    pasivoCirculante: parseNumber(rawInputs.pasivoCirculante),
    activos: parseNumber(rawInputs.activos),
    pasivos: parseNumber(rawInputs.pasivos),
    capitalContable: parseNumber(rawInputs.capitalContable),
    flujoOperativo: parseNumber(rawInputs.flujoOperativo),
    flujoInversion: parseNumber(rawInputs.flujoInversion),
    flujoFinanciero: parseNumber(rawInputs.flujoFinanciero),
  };

  const safe = (n) => (n == null ? 0 : n);
  const has = (n) => n != null;

  // ─── P&L ──────────────────────────────────────────────────
  // Margen Bruto = Ingresos − COGS
  const margenBruto = has(i.ingresos) && has(i.cogs) ? i.ingresos - i.cogs : null;

  // EBITDA = Ingresos − COGS − Opex
  const ebitda = has(i.ingresos) && has(i.cogs) && has(i.opex)
    ? i.ingresos - i.cogs - i.opex
    : null;

  // Margen EBITDA = (EBITDA / Ingresos) × 100
  const margenEbitdaPct = ebitda != null && i.ingresos
    ? (ebitda / i.ingresos) * 100
    : null;

  // Utilidad Neta = EBITDA − Impuestos − Intereses
  // Si EBITDA existe: cualquier impuesto/interés ausente cuenta como 0.
  const utilidadNeta = ebitda != null
    ? ebitda - safe(i.impuestos) - safe(i.intereses)
    : null;

  // Margen Neto = (Utilidad Neta / Ingresos) × 100
  const margenNetoPct = utilidadNeta != null && i.ingresos
    ? (utilidadNeta / i.ingresos) * 100
    : null;

  // ─── Caja ─────────────────────────────────────────────────
  // Flujo de Caja Libre = EBITDA − CapEx
  const flujoCajaLibre = ebitda != null && has(i.capex)
    ? ebitda - i.capex
    : null;

  // ─── Cobranza ─────────────────────────────────────────────
  // DSO = (CxC / Ingresos) × 365
  const dso = has(i.cxc) && i.ingresos
    ? (i.cxc / i.ingresos) * 365
    : null;

  // ─── Balance ──────────────────────────────────────────────
  // Capital de Trabajo = Activo Circulante − Pasivo Circulante
  const capitalTrabajo = has(i.activoCirculante) && has(i.pasivoCirculante)
    ? i.activoCirculante - i.pasivoCirculante
    : null;

  // Razón de Liquidez = Activo Circulante / Pasivo Circulante
  const razonLiquidez = has(i.activoCirculante) && i.pasivoCirculante
    ? i.activoCirculante / i.pasivoCirculante
    : null;

  // Patrimonio Neto = Capital Contable, o (Activos − Pasivos) si no se da
  const patrimonio = has(i.capitalContable)
    ? i.capitalContable
    : (has(i.activos) && has(i.pasivos) ? i.activos - i.pasivos : null);

  // ─── Rentabilidad ─────────────────────────────────────────
  // ROE = (Utilidad Neta / Capital Contable) × 100
  const roe = utilidadNeta != null && patrimonio
    ? (utilidadNeta / patrimonio) * 100
    : null;

  // ─── Resultado ────────────────────────────────────────────
  const numbers = {
    ingresos: i.ingresos,
    cogs: i.cogs,
    opex: i.opex,
    impuestos: i.impuestos,
    intereses: i.intereses,
    capex: i.capex,
    cxc: i.cxc,
    activos: i.activos,
    pasivos: i.pasivos,
    activoCirculante: i.activoCirculante,
    pasivoCirculante: i.pasivoCirculante,
    capitalContable: i.capitalContable,
    flujoOperativo: i.flujoOperativo,
    flujoInversion: i.flujoInversion,
    flujoFinanciero: i.flujoFinanciero,
    // Derivados
    margenBruto,
    ebitda,
    margenEbitdaPct,
    utilidadNeta,
    margenNetoPct,
    flujoCajaLibre,
    dso,
    capitalTrabajo,
    razonLiquidez,
    patrimonio,
    roe,
  };

  // Mapping a las claves del frontend (todas como strings formateados,
  // null si no se pudo calcular → el frontend los ignora con ?? oldValue)
  const formatted = {
    // Resumen Ejecutivo
    ctIngresos: formatMoney(i.ingresos),
    ctMargenEbitda: formatPercent(margenEbitdaPct),
    ctFlujoCaja: formatMoney(flujoCajaLibre),
    ctDso: formatDays(dso),

    // P&L
    ctIngresosOp: formatMoney(i.ingresos),
    ctCogs: formatMoney(i.cogs),
    ctMargenBruto: formatMoney(margenBruto),
    ctOpex: formatMoney(i.opex),
    ctEbitda: formatMoney(ebitda),
    ctUtilidadNeta: formatMoney(utilidadNeta),

    // Balance General
    ctActivos: formatMoney(i.activos),
    ctPasivos: formatMoney(i.pasivos),
    ctPatrimonio: formatMoney(patrimonio),
    ctCapitalTrabajo: formatMoney(capitalTrabajo),

    // Flujo de Caja
    ctFlujoOp: formatMoney(i.flujoOperativo),
    ctFlujoInversion: formatMoney(i.flujoInversion),
    ctFlujoFinanciero: formatMoney(i.flujoFinanciero),

    // Indicadores adicionales
    ctMargenNeto: formatPercent(margenNetoPct),
    ctRazonLiquidez: formatRatio(razonLiquidez),
    ctRoe: formatPercent(roe),
  };

  // Filtrar nulls del formatted para no pisar valores existentes con strings vacíos
  const cleanFormatted = Object.fromEntries(
    Object.entries(formatted).filter(([, v]) => v != null)
  );

  return { numbers, formatted: cleanFormatted };
}

// ───── Persistencia a snapshots por módulo ────────────────────
/**
 * Mapeo: módulo del backend → claves del frontend que le tocan.
 * Cuando persistimos KPIs, los repartimos por módulo según este mapa.
 */
const MODULE_KPI_MAP = {
  'Resumen Ejecutivo': ['ctIngresos', 'ctMargenEbitda', 'ctFlujoCaja', 'ctDso'],
  'Estado de Resultados (P&L)': [
    'ctIngresosOp', 'ctCogs', 'ctMargenBruto', 'ctOpex',
    'ctEbitda', 'ctUtilidadNeta', 'ctMargenNeto',
  ],
  'Balance General': ['ctActivos', 'ctPasivos', 'ctPatrimonio', 'ctCapitalTrabajo'],
  'Flujo de Caja': ['ctFlujoOp', 'ctFlujoInversion', 'ctFlujoFinanciero'],
  'Indicadores Financieros': ['ctMargenEbitda', 'ctMargenNeto', 'ctRazonLiquidez', 'ctRoe', 'ctDso'],
};

/**
 * Persiste los KPIs computados en sus snapshots correspondientes.
 * Falla suave por módulo: si uno no existe, salta y sigue.
 *
 * @returns array de { module, ok, error? }
 */
async function persistKpis(orgId, formatted, { period = 'current', userId } = {}) {
  const results = [];
  for (const [moduleName, keys] of Object.entries(MODULE_KPI_MAP)) {
    const subset = Object.fromEntries(
      keys.filter((k) => formatted[k] !== undefined).map((k) => [k, formatted[k]])
    );
    if (Object.keys(subset).length === 0) {
      results.push({ module: moduleName, ok: true, skipped: true, reason: 'no values' });
      continue;
    }
    try {
      // Merge con KPIs existentes para no pisar otros campos del módulo
      const { getKpis } = await import('./module.service.js');
      let current = {};
      try {
        const snap = await getKpis(orgId, moduleName, period);
        current = snap.values || {};
      } catch {
        // Módulo no existe → no podemos persistir, pero no es fatal
        results.push({ module: moduleName, ok: false, skipped: true, reason: 'module not found' });
        continue;
      }
      await setKpis(orgId, moduleName, {
        values: { ...current, ...subset },
        period,
        userId,
      });
      results.push({ module: moduleName, ok: true, written: Object.keys(subset).length });
    } catch (err) {
      results.push({ module: moduleName, ok: false, error: err.message });
    }
  }
  return results;
}

// ───── Entrada pública ────────────────────────────────────────
/**
 * Calcula KPIs y opcionalmente los persiste en los snapshots.
 *
 * @param {string} orgId
 * @param {object} opts
 * @param {object} opts.inputs   - inputs crudos (ver header)
 * @param {boolean} opts.persist - si true, escribe a kpi_snapshots
 * @param {string} opts.period   - default 'current'
 * @param {string} opts.userId   - para audit log
 */
export async function calculate(orgId, { inputs = {}, persist = true, period = 'current', userId } = {}) {
  if (!inputs || typeof inputs !== 'object') {
    throw new BadRequestError('Field "inputs" must be an object', 'INVALID_INPUTS');
  }

  const { numbers, formatted } = compute(inputs);

  let savedTo = null;
  if (persist) {
    savedTo = await persistKpis(orgId, formatted, { period, userId });
  }

  return {
    inputs,
    numbers,
    computed: formatted,
    savedTo,
    calculatedAt: new Date().toISOString(),
  };
}
