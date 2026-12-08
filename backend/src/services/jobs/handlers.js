// ═══════════════════════════════════════════════════════════════
//  JOB HANDLERS — Implementaciones por tipo de job
//
//  Cada handler recibe (orgId, params) y devuelve:
//    { result, impact, confidence, requiresApproval? }
//
//  Si lanza error, el runner marca el job como 'failed'.
// ═══════════════════════════════════════════════════════════════
import { query } from '../../db/pool.js';
import { calculate as financeCalculate, parseNumber } from '../finance.service.js';
import { analyze as intelligenceAnalyze } from '../intelligence.service.js';

// ───── Helpers ────────────────────────────────────────────────
async function loadKpisAcrossModules(orgId, moduleNames) {
  const result = await query(`
    SELECT m.name AS module, s.values
    FROM kpi_snapshots s
    JOIN modules m ON m.id = s.module_id
    WHERE s.org_id = $1 AND m.name = ANY($2::text[])
  `, [orgId, moduleNames]);
  const out = {};
  for (const row of result.rows) {
    out[row.module] = row.values || {};
  }
  return out;
}

async function loadEntries(orgId, moduleName, limit = 200) {
  const result = await query(`
    SELECT me.id, me.data, me.created_at
    FROM module_entries me
    JOIN modules m ON m.id = me.module_id
    WHERE me.org_id = $1 AND m.name = $2 AND me.deleted_at IS NULL
    ORDER BY me.created_at DESC
    LIMIT $3
  `, [orgId, moduleName, limit]);
  return result.rows;
}

// ═══════════════════════════════════════════════════════════════
//  1. RECOMPUTE_FINANCE — Recalcula KPIs financieros desde DB
// ═══════════════════════════════════════════════════════════════
export async function recompute_finance(orgId, params = {}) {
  // Inputs: pueden venir en params o leerse desde KPIs/entries existentes
  let inputs = params.inputs || {};

  if (Object.keys(inputs).length === 0) {
    // Auto-extracción desde el snapshot actual de KPIs
    const kpis = await loadKpisAcrossModules(orgId, [
      'Resumen Ejecutivo',
      'Estado de Resultados (P&L)',
      'Balance General',
      'Flujo de Caja',
    ]);
    const merged = Object.assign({}, ...Object.values(kpis));

    inputs = {
      ingresos: merged.ctIngresosOp || merged.ctIngresos,
      cogs: merged.ctCogs,
      opex: merged.ctOpex,
      activos: merged.ctActivos,
      pasivos: merged.ctPasivos,
      capitalContable: merged.ctPatrimonio,
      flujoOperativo: merged.ctFlujoOp,
      flujoInversion: merged.ctFlujoInversion,
      flujoFinanciero: merged.ctFlujoFinanciero,
    };

    // Augment desde Balance General entries
    const balanceEntries = await loadEntries(orgId, 'Balance General', 1);
    if (balanceEntries[0]?.data) {
      const d = balanceEntries[0].data;
      if (d.activosCirculantes) inputs.activoCirculante = d.activosCirculantes;
      if (d.pasivosCP) inputs.pasivoCirculante = d.pasivosCP;
    }

    // Augment desde Cartera y CxC (sumar no pagadas)
    const cxcEntries = await loadEntries(orgId, 'Cartera y CxC');
    if (cxcEntries.length > 0) {
      let total = 0;
      cxcEntries.forEach((e) => {
        if (e.data?.status !== 'Pagada') {
          const m = parseNumber(e.data?.monto);
          if (m) total += m;
        }
      });
      if (total > 0) inputs.cxc = total;
    }

    // Limpiar nullish
    inputs = Object.fromEntries(Object.entries(inputs).filter(([, v]) => v != null && v !== ''));
  }

  if (Object.keys(inputs).length === 0) {
    throw new Error('No hay datos financieros disponibles para recalcular');
  }

  const res = await financeCalculate(orgId, {
    inputs,
    persist: true,
    period: params.period || 'current',
  });

  const updatedCount = Object.keys(res.computed || {}).length;
  return {
    result: { computed: res.computed, savedTo: res.savedTo, inputsUsed: Object.keys(inputs) },
    impact: `${updatedCount} KPIs financieros recalculados`,
    confidence: 100, // cálculo determinista
    requiresApproval: false,
  };
}

// ═══════════════════════════════════════════════════════════════
//  2. RUN_INTELLIGENCE — Análisis automático por sector(es)
// ═══════════════════════════════════════════════════════════════
export async function run_intelligence(orgId, params = {}) {
  const sector = params.sector || 'all';
  const res = await intelligenceAnalyze(orgId, { sector });

  const totalAlerts = res.counts.critical + res.counts.warning;
  const impact = totalAlerts > 0
    ? `${res.insights.length} insights · ${res.counts.critical} crítico${res.counts.critical !== 1 ? 's' : ''} · ${res.counts.warning} atención`
    : `${res.insights.length} insights · todo en orden`;

  return {
    result: res,
    impact,
    confidence: 100,
    requiresApproval: false,
  };
}

// ═══════════════════════════════════════════════════════════════
//  3. HEALTH_SNAPSHOT — Snapshot consolidado del estado del negocio
// ═══════════════════════════════════════════════════════════════
export async function health_snapshot(orgId, params = {}) {
  // Recolecta KPIs, intelligence y conteos generales
  const [intelligence, kpis, modulesCount, entriesCount] = await Promise.all([
    intelligenceAnalyze(orgId, { sector: 'all' }),
    loadKpisAcrossModules(orgId, [
      'Resumen Ejecutivo',
      'Estado de Resultados (P&L)',
      'Balance General',
      'Indicadores Financieros',
    ]),
    query('SELECT COUNT(*)::int AS n FROM modules WHERE org_id = $1 AND is_active = TRUE', [orgId]),
    query('SELECT COUNT(*)::int AS n FROM module_entries WHERE org_id = $1 AND deleted_at IS NULL', [orgId]),
  ]);

  // Score de salud: 100 - (críticos × 15) - (warnings × 5)
  const healthScore = Math.max(
    0,
    100 - intelligence.counts.critical * 15 - intelligence.counts.warning * 5
  );

  const snapshot = {
    healthScore,
    intelligence: intelligence.counts,
    kpiSnapshot: Object.assign({}, ...Object.values(kpis)),
    activeModules: modulesCount.rows[0].n,
    totalEntries: entriesCount.rows[0].n,
    timestamp: new Date().toISOString(),
  };

  let status;
  if (healthScore >= 85) status = 'Excelente';
  else if (healthScore >= 70) status = 'Saludable';
  else if (healthScore >= 50) status = 'Requiere atención';
  else status = 'Crítico';

  return {
    result: snapshot,
    impact: `Salud del negocio: ${healthScore}/100 (${status})`,
    confidence: 95,
    requiresApproval: false,
  };
}

// ═══════════════════════════════════════════════════════════════
//  4. DETECT_ANOMALIES — Compara vs. snapshot anterior, marca outliers
// ═══════════════════════════════════════════════════════════════
export async function detect_anomalies(orgId, params = {}) {
  // Lee los últimos 2 snapshots de health para comparar
  const snapshots = await query(`
    SELECT result, completed_at
    FROM ia_jobs
    WHERE org_id = $1 AND type = 'health_snapshot' AND status = 'done'
    ORDER BY completed_at DESC
    LIMIT 2
  `, [orgId]);

  if (snapshots.rows.length < 2) {
    return {
      result: {
        anomalies: [],
        message: 'Necesito al menos 2 health snapshots para comparar. Vuelve a correr este job mañana.',
      },
      impact: 'Sin datos suficientes para comparación',
      confidence: 100,
      requiresApproval: false,
    };
  }

  const [current, previous] = snapshots.rows;
  const cKpi = current.result?.kpiSnapshot || {};
  const pKpi = previous.result?.kpiSnapshot || {};

  const anomalies = [];

  // Comparar valores numéricos parseables
  for (const key of Object.keys(cKpi)) {
    if (!key.startsWith('ct')) continue;
    const cur = parseNumber(cKpi[key]);
    const prev = parseNumber(pKpi[key]);
    if (cur == null || prev == null || prev === 0) continue;

    const change = ((cur - prev) / Math.abs(prev)) * 100;
    const absChange = Math.abs(change);

    // Outlier si cambió más de 25%
    if (absChange >= 25) {
      anomalies.push({
        kpi: key,
        previous: pKpi[key],
        current: cKpi[key],
        changePct: change,
        severity: absChange >= 50 ? 'critical' : 'warning',
      });
    }
  }

  // Health score change
  if (current.result?.healthScore != null && previous.result?.healthScore != null) {
    const delta = current.result.healthScore - previous.result.healthScore;
    if (Math.abs(delta) >= 15) {
      anomalies.push({
        kpi: 'healthScore',
        previous: previous.result.healthScore,
        current: current.result.healthScore,
        changePct: delta,
        severity: delta < 0 ? 'critical' : 'positive',
      });
    }
  }

  return {
    result: { anomalies, comparedFrom: previous.completed_at, comparedTo: current.completed_at },
    impact: anomalies.length > 0
      ? `${anomalies.length} anomalía${anomalies.length > 1 ? 's' : ''} detectada${anomalies.length > 1 ? 's' : ''}`
      : 'Sin anomalías significativas',
    confidence: 90,
    requiresApproval: anomalies.some((a) => a.severity === 'critical'),
  };
}

// ═══════════════════════════════════════════════════════════════
//  5. GENERATE_REPORT — Reporte ejecutivo en JSON
// ═══════════════════════════════════════════════════════════════
export async function generate_report(orgId, params = {}) {
  const [intelligence, kpis, modulesCount, entriesCount] = await Promise.all([
    intelligenceAnalyze(orgId, { sector: 'all' }),
    loadKpisAcrossModules(orgId, [
      'Resumen Ejecutivo',
      'Estado de Resultados (P&L)',
      'Balance General',
      'Flujo de Caja',
      'Indicadores Financieros',
    ]),
    query('SELECT COUNT(*)::int AS n FROM modules WHERE org_id = $1 AND is_active = TRUE', [orgId]),
    query('SELECT COUNT(*)::int AS n FROM module_entries WHERE org_id = $1 AND deleted_at IS NULL', [orgId]),
  ]);

  const merged = Object.assign({}, ...Object.values(kpis));

  const report = {
    generatedAt: new Date().toISOString(),
    period: params.period || 'current',
    sections: {
      ejecutivo: {
        ingresos: merged.ctIngresos || merged.ctIngresosOp || 'N/D',
        margenEbitda: merged.ctMargenEbitda || 'N/D',
        utilidadNeta: merged.ctUtilidadNeta || 'N/D',
        flujoCajaLibre: merged.ctFlujoCaja || 'N/D',
        dso: merged.ctDso || 'N/D',
      },
      balance: {
        activos: merged.ctActivos || 'N/D',
        pasivos: merged.ctPasivos || 'N/D',
        patrimonio: merged.ctPatrimonio || 'N/D',
        capitalTrabajo: merged.ctCapitalTrabajo || 'N/D',
        razonLiquidez: merged.ctRazonLiquidez || 'N/D',
      },
      rentabilidad: {
        roe: merged.ctRoe || 'N/D',
        margenNeto: merged.ctMargenNeto || 'N/D',
      },
      alertas: {
        criticas: intelligence.insights.filter((i) => i.severity === 'critical'),
        atencion: intelligence.insights.filter((i) => i.severity === 'warning'),
        positivas: intelligence.insights.filter((i) => i.severity === 'positive'),
      },
      operacion: {
        modulosActivos: modulesCount.rows[0].n,
        registrosTotales: entriesCount.rows[0].n,
      },
    },
  };

  const totalSecciones = Object.keys(report.sections).length;
  return {
    result: report,
    impact: `Reporte ejecutivo generado · ${totalSecciones} secciones · ${intelligence.insights.length} insights incluidos`,
    confidence: 100,
    requiresApproval: true, // Reportes siempre requieren OK antes de "publicarse"
  };
}

// ═══════════════════════════════════════════════════════════════
//  REGISTRY — mapeo type → handler + metadata para la UI
// ═══════════════════════════════════════════════════════════════
export const JOB_REGISTRY = {
  recompute_finance: {
    handler: recompute_finance,
    title: 'Recalcular KPIs Financieros',
    description: 'Recorre los datos del sector Contabilidad y recomputa todos los KPIs derivados.',
    sector: 'conta',
    defaultRequiresApproval: false,
  },
  run_intelligence: {
    handler: run_intelligence,
    title: 'Análisis de Inteligencia',
    description: 'Corre las reglas heurísticas en todos los sectores y detecta alertas.',
    sector: null,
    defaultRequiresApproval: false,
  },
  health_snapshot: {
    handler: health_snapshot,
    title: 'Snapshot de Salud del Negocio',
    description: 'Toma una foto consolidada de KPIs, alertas y métricas clave del negocio.',
    sector: null,
    defaultRequiresApproval: false,
  },
  detect_anomalies: {
    handler: detect_anomalies,
    title: 'Detección de Anomalías',
    description: 'Compara los KPIs actuales contra el snapshot anterior y marca cambios bruscos.',
    sector: null,
    defaultRequiresApproval: false, // se override a true si hay críticos
  },
  generate_report: {
    handler: generate_report,
    title: 'Generar Reporte Ejecutivo',
    description: 'Compila un reporte completo con KPIs, balance, rentabilidad y alertas.',
    sector: null,
    defaultRequiresApproval: true,
  },
};

export const JOB_TYPES = Object.keys(JOB_REGISTRY);
