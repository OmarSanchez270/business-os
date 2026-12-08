-- ═══════════════════════════════════════════════════════════════
--  Business OS — Schema Inicial (multi-tenant)
--  Migration 001: orgs, users, sessions, modules, entries, kpis,
--                 notifications, audit_log, import_jobs
-- ═══════════════════════════════════════════════════════════════

-- Extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ───── Helpers ─────────────────────────────────────────────────
-- Función para auto-actualizar updated_at en cada UPDATE
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ───── Organizations (tenants) ─────────────────────────────────
CREATE TABLE orgs (
  id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  slug          VARCHAR(64)  UNIQUE NOT NULL,
  name          VARCHAR(255) NOT NULL,
  rfc           VARCHAR(13),
  plan          VARCHAR(32)  NOT NULL DEFAULT 'free',
  settings      JSONB        NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TRIGGER orgs_set_updated_at BEFORE UPDATE ON orgs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_orgs_slug ON orgs(slug);

-- ───── Users ───────────────────────────────────────────────────
CREATE TABLE users (
  id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID         NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  email           VARCHAR(255) NOT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  name            VARCHAR(255) NOT NULL,
  role            VARCHAR(32)  NOT NULL DEFAULT 'user',  -- 'owner' | 'admin' | 'user'
  avatar_url      TEXT,
  last_login_at   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

  UNIQUE(org_id, email)
);

CREATE TRIGGER users_set_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_users_org ON users(org_id);
CREATE INDEX idx_users_email ON users(email);

-- ───── Sessions (refresh tokens) ───────────────────────────────
CREATE TABLE sessions (
  id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash    VARCHAR(255) NOT NULL,
  device_info   TEXT,
  ip_address    INET,
  expires_at    TIMESTAMPTZ  NOT NULL,
  revoked_at    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sessions_user ON sessions(user_id) WHERE revoked_at IS NULL;
CREATE INDEX idx_sessions_token ON sessions(token_hash);
CREATE INDEX idx_sessions_expiry ON sessions(expires_at) WHERE revoked_at IS NULL;

-- ───── Modules (instancias de módulo por org) ──────────────────
CREATE TABLE modules (
  id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id        UUID         NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  sector        VARCHAR(32)  NOT NULL,         -- 'gestion' | 'conta' | 'mkt' | 'web' | 'legal' | 'ia'
  name          VARCHAR(128) NOT NULL,         -- 'Resumen Ejecutivo', etc.
  config        JSONB        NOT NULL DEFAULT '{}',
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

  UNIQUE(org_id, name)
);

CREATE TRIGGER modules_set_updated_at BEFORE UPDATE ON modules
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_modules_org ON modules(org_id) WHERE is_active = TRUE;
CREATE INDEX idx_modules_sector ON modules(org_id, sector);

-- ───── Module Entries (datos por módulo, JSONB flexible) ───────
CREATE TABLE module_entries (
  id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id        UUID         NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  module_id     UUID         NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  data          JSONB        NOT NULL DEFAULT '{}',
  created_by    UUID         REFERENCES users(id) ON DELETE SET NULL,
  updated_by    UUID         REFERENCES users(id) ON DELETE SET NULL,
  deleted_at    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TRIGGER module_entries_set_updated_at BEFORE UPDATE ON module_entries
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_entries_module ON module_entries(module_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_entries_org ON module_entries(org_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_entries_data_gin ON module_entries USING GIN (data);
CREATE INDEX idx_entries_created ON module_entries(module_id, created_at DESC) WHERE deleted_at IS NULL;

-- ───── KPI Snapshots (KPIs editables/calculados por módulo) ────
CREATE TABLE kpi_snapshots (
  id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id        UUID         NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  module_id     UUID         NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  period        VARCHAR(20)  NOT NULL DEFAULT 'current',  -- 'current' | '2026-05' | etc.
  values        JSONB        NOT NULL DEFAULT '{}',
  generated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

  UNIQUE(module_id, period)
);

CREATE INDEX idx_kpis_org_period ON kpi_snapshots(org_id, period);

-- ───── Notifications ───────────────────────────────────────────
CREATE TABLE notifications (
  id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id        UUID         NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  user_id       UUID         REFERENCES users(id) ON DELETE CASCADE,  -- NULL = todos los usuarios de la org
  type          VARCHAR(64)  NOT NULL,                                 -- 'alert' | 'info' | 'task' | 'ai_insight'
  title         VARCHAR(255) NOT NULL,
  body          TEXT,
  sector        VARCHAR(32),
  metadata      JSONB        NOT NULL DEFAULT '{}',
  read_at       TIMESTAMPTZ,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notif_org_user ON notifications(org_id, user_id, created_at DESC);
CREATE INDEX idx_notif_unread ON notifications(user_id, created_at DESC) WHERE read_at IS NULL;

-- ───── Audit Log (compliance + debugging) ──────────────────────
CREATE TABLE audit_log (
  id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id        UUID         NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  user_id       UUID         REFERENCES users(id) ON DELETE SET NULL,
  action        VARCHAR(64)  NOT NULL,         -- 'create' | 'update' | 'delete' | 'login' | 'import'
  entity_type   VARCHAR(64),                   -- 'module_entry' | 'user' | 'kpi' | etc.
  entity_id     UUID,
  diff          JSONB,                         -- { before: {...}, after: {...} }
  ip_address    INET,
  user_agent    TEXT,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_org_time ON audit_log(org_id, created_at DESC);
CREATE INDEX idx_audit_entity ON audit_log(entity_type, entity_id);

-- ───── Import Jobs (tracking de imports) ───────────────────────
CREATE TABLE import_jobs (
  id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID         NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  user_id         UUID         REFERENCES users(id) ON DELETE SET NULL,
  module_id       UUID         REFERENCES modules(id) ON DELETE SET NULL,
  status          VARCHAR(20)  NOT NULL DEFAULT 'pending',  -- 'pending' | 'processing' | 'complete' | 'failed'
  source_type     VARCHAR(20)  NOT NULL,                    -- 'paste' | 'csv' | 'excel' | 'json'
  file_url        TEXT,
  raw_input       TEXT,
  result          JSONB,
  rows_imported   INT          NOT NULL DEFAULT 0,
  rows_failed     INT          NOT NULL DEFAULT 0,
  ai_enhanced     BOOLEAN      NOT NULL DEFAULT FALSE,
  error_message   TEXT,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  completed_at    TIMESTAMPTZ
);

CREATE INDEX idx_imports_org_time ON import_jobs(org_id, created_at DESC);
CREATE INDEX idx_imports_status ON import_jobs(status) WHERE status IN ('pending', 'processing');
