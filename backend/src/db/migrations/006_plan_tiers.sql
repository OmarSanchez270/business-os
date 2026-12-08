-- ═══════════════════════════════════════════════════════════════
--  Migration 006: Plan tiers (Starter/Core/Elite/Enterprise)
--
--  - Los planes legacy 'free'/'pro' pasan a 'enterprise' para no
--    quitar acceso a ninguna org existente (la demo incluida).
--  - El default para orgs nuevas (self-serve register) es 'core',
--    el tier más bajo que incluye Portal (1 usuario, IA + Conta).
--  - Índice compuesto (org_id, sector): el gating por plan consulta
--    el sector del módulo en cada request de /modules.
-- ═══════════════════════════════════════════════════════════════

UPDATE orgs SET plan = 'enterprise' WHERE plan IN ('free', 'pro');

ALTER TABLE orgs ALTER COLUMN plan SET DEFAULT 'core';

CREATE INDEX IF NOT EXISTS idx_modules_org_sector
  ON modules(org_id, sector) WHERE is_active = TRUE;
