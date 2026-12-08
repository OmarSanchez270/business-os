// ═══════════════════════════════════════════════════════════════
//  PLANS — Matriz de tiers comerciales del Business OS
//
//  Fuente: pricing 2026 (Starter / Core / Elite / Enterprise).
//  Solo describe lo que aplica al PORTAL (los features del bot de
//  WhatsApp — conversaciones, ruteo, pasarela — viven fuera de
//  este backend y no se modelan aquí).
//
//  - sectors:     códigos de `modules.sector` habilitados
//  - baseSeats:   usuarios del portal incluidos en el tier
//  - collabSeats: seats de colaborador adicionales contratables
//                 (Elite: costo por seat / Enterprise: preferencial)
//  El límite duro de usuarios activos = baseSeats + collabSeats.
// ═══════════════════════════════════════════════════════════════

export const PLANS = {
  starter: {
    label: 'Starter',
    portal: false,
    sectors: [],
    baseSeats: 0,
    collabSeats: 0,
  },
  core: {
    label: 'Core',
    portal: true,
    sectors: ['ia', 'conta'],
    baseSeats: 1,
    collabSeats: 0,
  },
  elite: {
    label: 'Elite',
    portal: true,
    sectors: ['ia', 'conta', 'gestion'],
    baseSeats: 3,
    collabSeats: 10,
  },
  enterprise: {
    label: 'Enterprise',
    portal: true,
    sectors: ['ia', 'conta', 'gestion', 'mkt', 'web', 'legal'],
    baseSeats: 10,
    collabSeats: 30,
  },
};

/**
 * Config del plan. Un valor desconocido (no debería ocurrir tras la
 * migración 006) resuelve a 'core' — fail-closed: nunca regalar
 * sectores por un typo en la BD.
 */
export function planConfig(plan) {
  return PLANS[plan] ?? PLANS.core;
}

export function maxSeats(plan) {
  const cfg = planConfig(plan);
  return cfg.baseSeats + cfg.collabSeats;
}
