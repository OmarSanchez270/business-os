// ═══════════════════════════════════════════════════════════════
//  SYNC — Helpers para hidratar y persistir datos del dashboard
//
//  Funciona con el modelo del frontend actual (kpiValues como dict
//  global, customEntries como dict por moduleName) y los traduce
//  a los endpoints de módulos del backend.
//
//  Estrategia:
//  - hydrateFromBackend(): trae todo lo guardado en backend y lo
//    devuelve en la forma que el frontend ya entiende.
//  - pushImportedData(): cuando se importa, escribe al backend.
//    Falla suave: si el backend está caído, no rompe el flujo.
// ═══════════════════════════════════════════════════════════════
import * as modulesApi from './modules.js';

/**
 * Decide si un payload importado son KPIs o entries de tabla.
 * Mismo criterio que ImportModal: objeto plano con valores → KPIs.
 */
function looksLikeKpis(data) {
  if (!data || typeof data !== 'object') return false;
  if (Array.isArray(data)) return false;
  // KPIs: objeto plano de pares clave→valor primitivo
  return Object.values(data).every(
    (v) => v === null || v === undefined || typeof v !== 'object'
  );
}

/**
 * Carga todos los módulos de la org y descarga sus entries + KPIs.
 * Devuelve { entriesByModule, kpisByModule, modules }.
 *
 * Pensado para llamarse una vez al login. Es tolerante a fallos:
 * si un módulo individual falla, lo omite y sigue con los demás.
 */
export async function hydrateFromBackend() {
  const result = {
    entriesByModule: {}, // { [moduleName]: Array<{ id, ...data }> }
    kpisByModule: {},    // { [moduleName]: { ...values } }
    modules: [],         // listado raw del backend
    errors: [],
  };

  let modulesList;
  try {
    const resp = await modulesApi.listModules();
    modulesList = resp.modules || [];
    result.modules = modulesList;
  } catch (err) {
    result.errors.push({ scope: 'listModules', message: err.message });
    return result;
  }

  // Disparamos todas las requests en paralelo (entries + kpis por módulo)
  await Promise.all(
    modulesList.flatMap((mod) => [
      modulesApi
        .listEntries(mod.name, { limit: 100 })
        .then((resp) => {
          const entries = (resp.entries || []).map((e) => ({
            __id: e.id,
            __createdAt: e.created_at,
            ...e.data,
          }));
          if (entries.length) result.entriesByModule[mod.name] = entries;
        })
        .catch((err) => {
          result.errors.push({ scope: `entries:${mod.name}`, message: err.message });
        }),

      modulesApi
        .getKpis(mod.name)
        .then((resp) => {
          if (resp?.values && Object.keys(resp.values).length) {
            result.kpisByModule[mod.name] = resp.values;
          }
        })
        .catch((err) => {
          // 404 es normal si nunca se han set KPIs para ese módulo
          if (err.status !== 404) {
            result.errors.push({ scope: `kpis:${mod.name}`, message: err.message });
          }
        }),
    ])
  );

  return result;
}

/**
 * Aplana { [moduleName]: { ...values } } en un solo dict global,
 * dando precedencia al primero que define cada clave.
 *
 * Útil porque kpiValues en App.jsx es un solo objeto plano global.
 */
export function flattenKpis(kpisByModule) {
  const out = {};
  for (const values of Object.values(kpisByModule)) {
    for (const [k, v] of Object.entries(values)) {
      if (out[k] === undefined) out[k] = v;
    }
  }
  return out;
}

/**
 * Persiste datos importados al backend.
 * Decide solo si va como KPI snapshot o como entry de tabla.
 *
 * @returns { ok: boolean, kind: 'kpis'|'entry'|'skip', error?: Error }
 */
export async function pushImportedData(moduleName, data) {
  if (!moduleName || !data) return { ok: false, kind: 'skip' };

  try {
    if (looksLikeKpis(data)) {
      await modulesApi.setKpis(moduleName, data);
      return { ok: true, kind: 'kpis' };
    }

    // Si es array, mandamos cada item como entry
    if (Array.isArray(data)) {
      await Promise.all(data.map((row) => modulesApi.createEntry(moduleName, row)));
      return { ok: true, kind: 'entry', count: data.length };
    }

    // Objeto con anidados: lo guardamos como un solo entry
    await modulesApi.createEntry(moduleName, data);
    return { ok: true, kind: 'entry', count: 1 };
  } catch (err) {
    return { ok: false, kind: 'error', error: err };
  }
}

// ═══════════════════════════════════════════════════════════════
//  PERSONAL DATASETS — Hidratación con seed automático
//
//  Para módulos cuyo state vive en App.jsx como un array fijo
//  (talentData, attendanceData, etc.), esta familia de helpers:
//    1. Lee los entries del módulo en backend.
//    2. Si está vacío → sube los mocks (seed) y devuelve los mocks.
//    3. Si tiene datos → devuelve los entries (cada uno con __id
//       para futuras ediciones).
// ═══════════════════════════════════════════════════════════════

/**
 * Hidrata un dataset tipo array (Talentos, Asistencias, etc.).
 * Si el módulo del backend está vacío, sube los mocks como semilla
 * inicial — así la primera vez se ve igual que antes y a partir
 * de ahí las modificaciones persisten.
 *
 * @returns { items, source: 'backend'|'seeded'|'mocks' }
 */
export async function hydrateModuleArray(moduleName, mocks = []) {
  try {
    const resp = await modulesApi.listEntries(moduleName, { limit: 200 });
    const entries = resp.entries || [];

    if (entries.length > 0) {
      return {
        items: entries.map((e) => ({ __id: e.id, ...e.data })),
        source: 'backend',
      };
    }

    // Vacío → sembrar con los mocks
    if (mocks.length > 0) {
      const created = await Promise.all(
        mocks.map((mock) => modulesApi.createEntry(moduleName, mock).catch(() => null))
      );
      return {
        items: created
          .map((c, i) => (c ? { __id: c.id, ...c.data } : { ...mocks[i] }))
          .filter(Boolean),
        source: 'seeded',
      };
    }

    return { items: [], source: 'backend' };
  } catch (err) {
    // Backend caído → usar mocks locales
    return { items: mocks.map((m) => ({ ...m })), source: 'mocks', error: err };
  }
}

/**
 * Crea una entrada nueva en el módulo y devuelve el item con __id.
 * Falla suave: si el backend está caído, devuelve null y el caller
 * puede decidir mantener solo el state local.
 */
export async function pushModuleEntry(moduleName, data) {
  try {
    const created = await modulesApi.createEntry(moduleName, data);
    return { ok: true, item: { __id: created.id, ...created.data } };
  } catch (err) {
    return { ok: false, error: err };
  }
}

/**
 * Actualiza una entrada existente (merge por default — solo cambia
 * los campos que se pasan; los demás se mantienen).
 */
export async function updateModuleEntry(moduleName, entryId, data, { replace = false } = {}) {
  try {
    const updated = await modulesApi.updateEntry(moduleName, entryId, data, { replace });
    return { ok: true, item: { __id: updated.id, ...updated.data } };
  } catch (err) {
    return { ok: false, error: err };
  }
}

/**
 * Borra (soft) una entrada del módulo.
 */
export async function removeModuleEntry(moduleName, entryId) {
  try {
    await modulesApi.deleteEntry(moduleName, entryId);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err };
  }
}

/**
 * Sube un único KPI editado inline (caso edit-in-place).
 * Hace merge contra los KPIs actuales del módulo para no pisar otros.
 */
export async function pushKpiUpdate(moduleName, key, value) {
  try {
    let current = {};
    try {
      const resp = await modulesApi.getKpis(moduleName);
      current = resp?.values || {};
    } catch (err) {
      if (err.status !== 404) throw err;
    }
    const next = { ...current, [key]: value };
    await modulesApi.setKpis(moduleName, next);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err };
  }
}
