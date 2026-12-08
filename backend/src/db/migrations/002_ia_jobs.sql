-- ═══════════════════════════════════════════════════════════════
--  Migration 002: IA Jobs system
--
--  Tabla central para el sistema de jobs autónomos.
--  Cada fila = una tarea que ejecuta Asistente IA en background:
--  recálculo de KPIs, análisis de inteligencia, detección de
--  anomalías, generación de reportes, snapshots de salud, etc.
--
--  Estados posibles:
--    pending           - en cola, listo para correr
--    running           - en ejecución
--    pending_approval  - terminó pero requiere OK del usuario
--    done              - completado exitosamente
--    failed            - falló (error en `error` column)
--    cancelled         - cancelado antes de correr o por aprobación rechazada
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE ia_jobs (
  id                 UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id             UUID         NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,

  -- Identificación
  type               VARCHAR(64)  NOT NULL,  -- 'recompute_finance' | 'run_intelligence' | 'health_snapshot' | 'detect_anomalies' | 'generate_report'
  title              VARCHAR(255) NOT NULL,  -- Display name ("Recálculo de KPIs Financieros")
  module             VARCHAR(255),           -- Módulo target (opcional, ej: "Contabilidad")
  sector             VARCHAR(32),            -- Sector target (opcional, 'conta'|'gestion'|...)

  -- Estado
  status             VARCHAR(32)  NOT NULL DEFAULT 'pending',
  requires_approval  BOOLEAN      NOT NULL DEFAULT FALSE,

  -- Datos
  params             JSONB        NOT NULL DEFAULT '{}',  -- inputs del job
  result             JSONB,                                 -- output (cuando done)
  impact             VARCHAR(255),                          -- "3 alertas detectadas", "KPIs +12 actualizados"
  confidence         INT          CHECK (confidence BETWEEN 0 AND 100),
  error              TEXT,                                  -- mensaje de error (cuando failed)

  -- Programación
  scheduled_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),   -- cuándo debe correr (puede ser futuro)
  started_at         TIMESTAMPTZ,
  completed_at       TIMESTAMPTZ,
  approved_at        TIMESTAMPTZ,
  approved_by        UUID         REFERENCES users(id) ON DELETE SET NULL,

  -- Auditoría
  triggered_by       VARCHAR(32)  NOT NULL DEFAULT 'manual', -- 'manual' | 'cron' | 'event'
  created_by         UUID         REFERENCES users(id) ON DELETE SET NULL,
  created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TRIGGER ia_jobs_set_updated_at BEFORE UPDATE ON ia_jobs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Índice para el job runner: encuentra jobs pendientes a ejecutar
CREATE INDEX idx_ia_jobs_pending ON ia_jobs(scheduled_at)
  WHERE status = 'pending';

-- Índice para listados en UI: jobs por org ordenados por fecha
CREATE INDEX idx_ia_jobs_org_recent ON ia_jobs(org_id, created_at DESC);

-- Índice para los que esperan aprobación (badge en UI)
CREATE INDEX idx_ia_jobs_pending_approval ON ia_jobs(org_id, created_at DESC)
  WHERE status = 'pending_approval';
