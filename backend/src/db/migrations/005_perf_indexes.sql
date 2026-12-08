-- ═══════════════════════════════════════════════════════════════
--  Migration 005: Índices de rendimiento faltantes
--
--  El esquema ya estaba bien indexado. Lo único que faltaba eran los
--  índices sobre las FK created_by / updated_by de module_entries, que
--  se usan en los LEFT JOIN a users dentro de listEntries(). Sin ellos,
--  cada listado hacía un scan sobre users por cada entry.
-- ═══════════════════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS idx_entries_created_by ON module_entries(created_by);
CREATE INDEX IF NOT EXISTS idx_entries_updated_by ON module_entries(updated_by);
