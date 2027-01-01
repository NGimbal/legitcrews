-- Migration 0006: Distinguish contracting companies from individual trade licensees
ALTER TABLE businesses ADD COLUMN entity_kind TEXT NOT NULL DEFAULT 'company' CHECK (entity_kind IN ('company', 'individual'));
CREATE INDEX IF NOT EXISTS idx_businesses_entity_kind ON businesses(entity_kind);
