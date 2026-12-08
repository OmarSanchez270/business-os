// ═══════════════════════════════════════════════════════════════
//  INTELLIGENCE SERVICE — Análisis automático y alertas por sector
//
//  Para cada sector, lee los datos relevantes (KPIs y entries) y
//  aplica reglas heurísticas para generar insights:
//    - severity: 'critical' | 'warning' | 'info' | 'positive'
//    - title:    headline corto
//    - message:  explicación 1-2 frases
//    - action:   recomendación concreta (opcional)
//    - metric:   { name, value, threshold } (opcional)
//
//  Las reglas son deterministas — no LLM. La idea es que si los
//  números cumplen X condición, generamos una alerta. Sencillo,
//  rápido, sin costo de tokens, y fácil de auditar.
// ═══════════════════════════════════════════════════════════════
import { query } from '../db/pool.js';
import { parseNumber } from './finance.service.js';

// ───── Helpers ────────────────────────────────────────────────
function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function insight({ sector, module = null, severity, title, message, action = null, metric = null }) {
  return {
    id: uid(severity[0]),
    sector,
    module,
    severity,
    title,
    message,
    action,
    metric,
  };
}

/**
 * Lee KPIs guardados de un módulo (o {} si no hay).
 */
async function loadKpis(orgId, moduleName) {
  const result = await query(`
    SELECT s.values
    FROM kpi_snapshots s
    JOIN modules m ON m.id = s.module_id
    WHERE s.org_id = $1 AND m.name = $2 AND m.is_active = TRUE
    ORDER BY s.generated_at DESC
    LIMIT 1
  `, [orgId, moduleName]);
  return result.rows[0]?.values || {};
}

/**
 * Lee entries de un módulo (data crudo, máx N entries más recientes).
 */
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
//  SECTOR: CONTABILIDAD
// ═══════════════════════════════════════════════════════════════
async function analyzeFinance(orgId) {
  const insights = [];

  // KPIs financieros (todos en el snapshot de Resumen Ejecutivo,
  // P&L, Balance, Indicadores Financieros)
  const [resumen, pnl, balance, indicadores] = await Promise.all([
    loadKpis(orgId, 'Resumen Ejecutivo'),
    loadKpis(orgId, 'Estado de Resultados (P&L)'),
    loadKpis(orgId, 'Balance General'),
    loadKpis(orgId, 'Indicadores Financieros'),
  ]);
  const all = { ...resumen, ...pnl, ...balance, ...indicadores };

  // ─── DSO ──
  const dso = parseNumber(all.ctDso);
  if (dso != null) {
    if (dso > 60) {
      insights.push(insight({
        sector: 'conta', module: 'Cartera y CxC', severity: 'critical',
        title: `DSO crítico: ${Math.round(dso)} días`,
        message: 'Estás cobrando muy lento. Cada día de DSO es liquidez atorada en cuentas por cobrar.',
        action: 'Revisa la antigüedad de tu cartera y prioriza cobros sobre los clientes con mayor monto.',
        metric: { name: 'DSO', value: Math.round(dso), threshold: 60, unit: 'días' },
      }));
    } else if (dso > 45) {
      insights.push(insight({
        sector: 'conta', module: 'Cartera y CxC', severity: 'warning',
        title: `DSO en ${Math.round(dso)} días`,
        message: 'Tu cobranza está por encima de la meta sana (≤45 días). Esto presiona el flujo de caja.',
        action: 'Llama a los 3 clientes con mayor antigüedad esta semana.',
        metric: { name: 'DSO', value: Math.round(dso), threshold: 45, unit: 'días' },
      }));
    } else if (dso < 25) {
      insights.push(insight({
        sector: 'conta', severity: 'positive',
        title: `Cobranza saludable (${Math.round(dso)} días)`,
        message: 'Tu DSO está muy por debajo del estándar — excelente gestión de cuentas por cobrar.',
        metric: { name: 'DSO', value: Math.round(dso), threshold: 45, unit: 'días' },
      }));
    }
  }

  // ─── Margen EBITDA ──
  const margen = parseNumber(all.ctMargenEbitda);
  if (margen != null) {
    if (margen < 5) {
      insights.push(insight({
        sector: 'conta', module: 'Estado de Resultados (P&L)', severity: 'critical',
        title: `Margen EBITDA crítico: ${margen.toFixed(1)}%`,
        message: 'Estás operando casi sin margen. Una baja en ingresos o un alza en costos te mete en pérdida.',
        action: 'Revisa la cascada P&L: ¿es problema de COGS o de Opex? Identifica el rubro que más creció.',
        metric: { name: 'Margen EBITDA', value: margen, threshold: 5, unit: '%' },
      }));
    } else if (margen < 15) {
      insights.push(insight({
        sector: 'conta', module: 'Estado de Resultados (P&L)', severity: 'warning',
        title: `Margen EBITDA bajo: ${margen.toFixed(1)}%`,
        message: 'Tu margen está por debajo del estándar saludable (15%+). Hay espacio para optimizar.',
        action: 'Compara COGS y Opex contra el período anterior — busca el rubro que más subió.',
        metric: { name: 'Margen EBITDA', value: margen, threshold: 15, unit: '%' },
      }));
    } else if (margen >= 30) {
      insights.push(insight({
        sector: 'conta', severity: 'positive',
        title: `Margen EBITDA fuerte: ${margen.toFixed(1)}%`,
        message: 'Excelente rentabilidad operativa. Tienes capacidad para reinvertir o escalar.',
        metric: { name: 'Margen EBITDA', value: margen, threshold: 30, unit: '%' },
      }));
    }
  }

  // ─── Razón de Liquidez ──
  const liquidez = parseNumber(all.ctRazonLiquidez);
  if (liquidez != null) {
    if (liquidez < 1) {
      insights.push(insight({
        sector: 'conta', module: 'Balance General', severity: 'critical',
        title: `Riesgo de liquidez (${liquidez.toFixed(2)}x)`,
        message: 'Tus pasivos de corto plazo superan tus activos circulantes — riesgo serio de no poder pagar a tiempo.',
        action: 'Considera renegociar plazos con proveedores o asegurar una línea de crédito puente.',
        metric: { name: 'Razón Liquidez', value: liquidez, threshold: 1, unit: 'x' },
      }));
    } else if (liquidez < 1.5) {
      insights.push(insight({
        sector: 'conta', module: 'Balance General', severity: 'warning',
        title: `Liquidez ajustada (${liquidez.toFixed(2)}x)`,
        message: 'Cerca del límite. Por cada peso que debes a corto plazo solo tienes ~1.2 disponibles.',
        action: 'Acelera cobranza y revisa si puedes diferir pagos no urgentes.',
        metric: { name: 'Razón Liquidez', value: liquidez, threshold: 1.5, unit: 'x' },
      }));
    }
  }

  // ─── Capital de Trabajo ──
  const capTrab = parseNumber(all.ctCapitalTrabajo);
  if (capTrab != null && capTrab < 0) {
    insights.push(insight({
      sector: 'conta', module: 'Balance General', severity: 'critical',
      title: 'Capital de trabajo negativo',
      message: 'Tus pasivos de corto plazo exceden tus activos circulantes. La operación diaria está en riesgo.',
      action: 'Prioridad #1: convertir activos no esenciales a efectivo o conseguir financiamiento de corto plazo.',
    }));
  }

  // ─── ROE ──
  const roe = parseNumber(all.ctRoe);
  if (roe != null) {
    if (roe < 0) {
      insights.push(insight({
        sector: 'conta', severity: 'critical',
        title: `ROE negativo (${roe.toFixed(1)}%)`,
        message: 'La empresa está destruyendo valor sobre el capital invertido por los dueños.',
      }));
    } else if (roe > 25) {
      insights.push(insight({
        sector: 'conta', severity: 'positive',
        title: `ROE excelente (${roe.toFixed(1)}%)`,
        message: 'Estás generando un rendimiento muy alto sobre el capital de los dueños.',
        metric: { name: 'ROE', value: roe, threshold: 15, unit: '%' },
      }));
    }
  }

  // ─── Concentración de Cartera (CxC) ──
  const cxcEntries = await loadEntries(orgId, 'Cartera y CxC');
  if (cxcEntries.length > 0) {
    const activas = cxcEntries.filter((e) => e.data?.status !== 'Pagada');
    const totales = activas.map((e) => parseNumber(e.data?.monto)).filter((n) => n != null);
    const total = totales.reduce((s, n) => s + n, 0);
    if (total > 0 && totales.length >= 3) {
      const max = Math.max(...totales);
      const concentracion = (max / total) * 100;
      if (concentracion > 40) {
        const cliente = activas.find((e) => parseNumber(e.data?.monto) === max)?.data?.cliente;
        insights.push(insight({
          sector: 'conta', module: 'Cartera y CxC', severity: 'warning',
          title: `Cartera concentrada en 1 cliente`,
          message: `${cliente || 'Un cliente'} representa ${concentracion.toFixed(0)}% del total por cobrar (${activas.length} cuentas activas). Riesgo de impacto fuerte si se atrasa.`,
          action: 'Diversifica clientes o pide anticipo / garantía a esta cuenta.',
          metric: { name: 'Concentración', value: concentracion, threshold: 40, unit: '%' },
        }));
      }
    }

    const vencidas = activas.filter((e) => e.data?.status === 'Vencida' || e.data?.status === 'Incobrable');
    if (vencidas.length > 0 && activas.length > 0) {
      const pctVencida = (vencidas.length / activas.length) * 100;
      if (pctVencida > 25) {
        insights.push(insight({
          sector: 'conta', module: 'Cartera y CxC', severity: 'warning',
          title: `${vencidas.length} de ${activas.length} cuentas vencidas`,
          message: `${pctVencida.toFixed(0)}% de tu cartera está vencida o incobrable.`,
          action: 'Inicia gestión de cobranza inmediata sobre las vencidas.',
        }));
      }
    }
  }

  return insights;
}

// ═══════════════════════════════════════════════════════════════
//  SECTOR: PERSONAL
// ═══════════════════════════════════════════════════════════════
async function analyzePersonal(orgId) {
  const insights = [];

  const [talentos, asistencias, quejas, preferencias] = await Promise.all([
    loadEntries(orgId, 'Gestión de Talentos'),
    loadEntries(orgId, 'Asistencias'),
    loadEntries(orgId, 'Quejas y Solicitudes'),
    loadEntries(orgId, 'Preferencias'),
  ]);

  // ─── Riesgo de fuga ──
  if (talentos.length > 0) {
    const altoRiesgo = talentos.filter((t) => t.data?.flightRisk === 'high');
    const medioRiesgo = talentos.filter((t) => t.data?.flightRisk === 'medium');
    if (altoRiesgo.length >= 3) {
      insights.push(insight({
        sector: 'gestion', module: 'Gestión de Talentos', severity: 'critical',
        title: `${altoRiesgo.length} personas en alto riesgo de fuga`,
        message: `${altoRiesgo.map((t) => t.data?.name).filter(Boolean).slice(0, 3).join(', ')} tienen señales fuertes de salida.`,
        action: 'Agenda 1:1 esta semana para entender motivadores y plan de retención.',
      }));
    } else if (altoRiesgo.length > 0) {
      insights.push(insight({
        sector: 'gestion', module: 'Gestión de Talentos', severity: 'warning',
        title: `${altoRiesgo.length} persona${altoRiesgo.length > 1 ? 's' : ''} en alto riesgo de fuga`,
        message: altoRiesgo.map((t) => t.data?.name).filter(Boolean).join(', '),
        action: 'Conversación 1:1 prioritaria.',
      }));
    } else if (medioRiesgo.length >= 5) {
      insights.push(insight({
        sector: 'gestion', module: 'Gestión de Talentos', severity: 'info',
        title: `${medioRiesgo.length} colaboradores en riesgo medio`,
        message: 'Vigila las señales — pueden escalar a alto si no hay intervención.',
      }));
    }

    // Top performers
    const scored = talentos.filter((t) => t.data?.score != null);
    if (scored.length > 0) {
      const avg = scored.reduce((s, t) => s + Number(t.data.score), 0) / scored.length;
      if (avg >= 85) {
        insights.push(insight({
          sector: 'gestion', severity: 'positive',
          title: `Score promedio ${avg.toFixed(0)}/100`,
          message: 'Equipo con desempeño consistentemente alto.',
        }));
      } else if (avg < 65) {
        insights.push(insight({
          sector: 'gestion', module: 'Gestión de Talentos', severity: 'warning',
          title: `Score promedio bajo (${avg.toFixed(0)}/100)`,
          message: 'El equipo en general no está alcanzando su potencial. Revisa si es un tema de claridad de objetivos, capacitación o liderazgo.',
        }));
      }
    }
  }

  // ─── Asistencia / Puntualidad ──
  if (asistencias.length > 0) {
    const lowPunct = asistencias.filter((a) => Number(a.data?.monthly?.punctuality ?? 100) < 80);
    if (lowPunct.length > 0) {
      insights.push(insight({
        sector: 'gestion', module: 'Asistencias', severity: 'warning',
        title: `${lowPunct.length} colaborador${lowPunct.length > 1 ? 'es' : ''} con baja puntualidad`,
        message: lowPunct.map((a) => `${a.data?.name} (${a.data?.monthly?.punctuality}%)`).join(', '),
        action: 'Conversaciones individuales — puede ser tema personal o de proceso.',
      }));
    }
    const highAbs = asistencias.filter((a) => Number(a.data?.monthly?.absences ?? 0) >= 3);
    if (highAbs.length > 0) {
      insights.push(insight({
        sector: 'gestion', module: 'Asistencias', severity: 'warning',
        title: `${highAbs.length} con ausentismo elevado`,
        message: `${highAbs.map((a) => a.data?.name).filter(Boolean).join(', ')} acumulan 3+ ausencias en el mes.`,
      }));
    }
  }

  // ─── Quejas pendientes ──
  if (quejas.length > 0) {
    const pendientes = quejas.filter((q) =>
      q.data?.status === 'Pendiente' || q.data?.status === 'En Revisión'
    );
    const altas = pendientes.filter((q) => q.data?.priority === 'Alta' || q.data?.priority === 'Crítica');
    if (altas.length > 0) {
      insights.push(insight({
        sector: 'gestion', module: 'Quejas y Solicitudes', severity: 'critical',
        title: `${altas.length} queja${altas.length > 1 ? 's' : ''} de alta prioridad sin resolver`,
        message: 'Estos casos suelen escalar rápido si no se atienden.',
        action: 'Asigna responsable y fecha de resolución hoy.',
      }));
    } else if (pendientes.length >= 5) {
      insights.push(insight({
        sector: 'gestion', module: 'Quejas y Solicitudes', severity: 'warning',
        title: `${pendientes.length} solicitudes pendientes`,
        message: 'Volumen acumulado — revisa si es un patrón (ej: muchas del mismo tipo).',
      }));
    }
  }

  return insights;
}

// ═══════════════════════════════════════════════════════════════
//  SECTOR: MARKETING
// ═══════════════════════════════════════════════════════════════
async function analyzeMarketing(orgId) {
  const insights = [];

  const campañas = await loadEntries(orgId, 'Dashboard de Campañas');

  if (campañas.length > 0) {
    const activas = campañas.filter((c) => c.data?.status === 'Activa');

    // Campañas sin presupuesto / mal configuradas
    const sinPresupuesto = activas.filter((c) => {
      const b = parseNumber(c.data?.budget);
      return b == null || b === 0;
    });
    if (sinPresupuesto.length > 0) {
      insights.push(insight({
        sector: 'mkt', module: 'Dashboard de Campañas', severity: 'warning',
        title: `${sinPresupuesto.length} campaña${sinPresupuesto.length > 1 ? 's' : ''} activa${sinPresupuesto.length > 1 ? 's' : ''} sin presupuesto`,
        message: 'No puedes medir ROAS ni CPA sin presupuesto registrado.',
        action: 'Edita las campañas y registra el budget mensual.',
      }));
    }

    if (activas.length === 0 && campañas.length > 0) {
      insights.push(insight({
        sector: 'mkt', severity: 'info',
        title: 'Sin campañas activas',
        message: `Todas las ${campañas.length} campañas están pausadas o finalizadas.`,
      }));
    } else if (activas.length >= 5) {
      insights.push(insight({
        sector: 'mkt', severity: 'info',
        title: `${activas.length} campañas activas en paralelo`,
        message: 'Muchas campañas simultáneas dificultan la atribución. Considera consolidar.',
      }));
    }
  }

  return insights;
}

// ═══════════════════════════════════════════════════════════════
//  DISPATCHER
// ═══════════════════════════════════════════════════════════════
const SECTOR_ANALYZERS = {
  conta: analyzeFinance,
  gestion: analyzePersonal,
  mkt: analyzeMarketing,
};

/**
 * Corre el análisis para uno o todos los sectores.
 *
 * @param {string} orgId
 * @param {object} opts
 * @param {string} opts.sector - 'conta'|'gestion'|'mkt'|'all' (default 'all')
 * @param {string[]} [opts.sectors] - lista explícita de sectores a analizar
 *   (usada por el gating de plan: 'all' restringido a los del tier)
 *
 * @returns { sector, insights, counts: {critical, warning, info, positive}, analyzedAt }
 */
export async function analyze(orgId, { sector = 'all', sectors = null } = {}) {
  const toAnalyze = sectors ?? (sector === 'all' ? Object.keys(SECTOR_ANALYZERS) : [sector]);

  const results = await Promise.all(
    toAnalyze
      .filter((s) => SECTOR_ANALYZERS[s])
      .map(async (s) => {
        try {
          return await SECTOR_ANALYZERS[s](orgId);
        } catch (err) {
          // Falla suave por sector — un error en uno no rompe los demás
          return [insight({
            sector: s, severity: 'info',
            title: 'Análisis incompleto',
            message: `No se pudo analizar este sector: ${err.message}`,
          })];
        }
      })
  );

  const insights = results.flat();
  const counts = {
    critical: insights.filter((i) => i.severity === 'critical').length,
    warning: insights.filter((i) => i.severity === 'warning').length,
    info: insights.filter((i) => i.severity === 'info').length,
    positive: insights.filter((i) => i.severity === 'positive').length,
  };

  return {
    sector,
    insights,
    counts,
    analyzedAt: new Date().toISOString(),
  };
}
