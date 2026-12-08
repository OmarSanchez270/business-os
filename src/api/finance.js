// ═══════════════════════════════════════════════════════════════
//  FINANCE API — Cálculo de KPIs financieros en backend
//
//  El backend recibe inputs crudos (ingresos, cogs, opex, etc.)
//  y devuelve los KPIs ya formateados, listos para mergear en
//  kpiValues del frontend.
// ═══════════════════════════════════════════════════════════════
import { api } from './client.js';
import { getCurrentOrg } from './auth.js';

function orgPrefix() {
  const org = getCurrentOrg();
  if (!org?.id) throw new Error('No active organization');
  return `/orgs/${org.id}/finance`;
}

/**
 * Calcula y persiste los KPIs financieros.
 *
 * @param {object} inputs - { ingresos, cogs, opex, impuestos, intereses,
 *                           capex, cxc, activoCirculante, pasivoCirculante,
 *                           activos, pasivos, capitalContable,
 *                           flujoOperativo, flujoInversion, flujoFinanciero }
 * @param {object} options - { period?: 'current' }
 *
 * @returns { inputs, numbers, computed: { ctIngresos, ctEbitda, ... },
 *            savedTo: [...], calculatedAt }
 */
export async function calculate(inputs, { period } = {}) {
  return await api.post(`${orgPrefix()}/calculate`, { inputs, period });
}

/**
 * Igual que calculate() pero NO persiste — útil para mostrar un preview
 * antes de confirmar.
 */
export async function preview(inputs, { period } = {}) {
  return await api.post(`${orgPrefix()}/preview`, { inputs, period });
}

/**
 * Helper: extrae los inputs financieros desde un dict de formData
 * (los campos que el usuario llenó en el modal de Contabilidad).
 *
 * Acepta tanto las claves crudas (ingresos, cogs, ...) como las
 * claves con prefijo del frontend (ctIngresos, ctCogs, ...).
 */
export function extractInputsFromForm(formData = {}) {
  const map = {
    // Claves directas
    ingresos: ['ingresos', 'ctIngresos', 'ctIngresosOp'],
    cogs: ['cogs', 'ctCogs'],
    opex: ['opex', 'ctOpex'],
    impuestos: ['impuestos', 'ctImpuestos'],
    intereses: ['intereses', 'ctIntereses'],
    capex: ['capex', 'ctCapex'],
    cxc: ['cxc', 'ctCxc'],
    activoCirculante: ['activoCirculante', 'ctActivoCirculante'],
    pasivoCirculante: ['pasivoCirculante', 'ctPasivoCirculante'],
    activos: ['activos', 'ctActivos'],
    pasivos: ['pasivos', 'ctPasivos'],
    capitalContable: ['capitalContable', 'ctCapitalContable', 'ctPatrimonio'],
    flujoOperativo: ['flujoOperativo', 'ctFlujoOp'],
    flujoInversion: ['flujoInversion', 'ctFlujoInversion'],
    flujoFinanciero: ['flujoFinanciero', 'ctFlujoFinanciero'],
  };

  const out = {};
  for (const [target, sources] of Object.entries(map)) {
    for (const src of sources) {
      if (formData[src] != null && formData[src] !== '') {
        out[target] = formData[src];
        break;
      }
    }
  }
  return out;
}
