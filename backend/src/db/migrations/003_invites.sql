-- ═══════════════════════════════════════════════════════════════
--  Migration 003: Invitaciones de equipo + campo is_active en users
-- ═══════════════════════════════════════════════════════════════

-- Campo para desactivar usuarios sin borrarlos
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
CREATE INDEX IF NOT EXISTS idx_users_active ON users(org_id) WHERE is_active = TRUE;

-- ───── Org Invites ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS org_invites (
  id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id        UUID         NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  email         VARCHAR(255) NOT NULL,
  role          VARCHAR(32)  NOT NULL DEFAULT 'user',  -- 'admin' | 'user'
  token         VARCHAR(128) NOT NULL UNIQUE,
  invited_by    UUID         NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  expires_at    TIMESTAMPTZ  NOT NULL,
  accepted_at   TIMESTAMPTZ,
  revoked_at    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_invites_org ON org_invites(org_id) WHERE accepted_at IS NULL AND revoked_at IS NULL;
CREATE INDEX idx_invites_token ON org_invites(token) WHERE accepted_at IS NULL AND revoked_at IS NULL;
CREATE INDEX idx_invites_email ON org_invites(email);
