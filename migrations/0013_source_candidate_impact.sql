-- Migration 0013: Coverage Scorecard Impact Ranking on source_candidates
-- Scores every discovered source candidate (0-100) by its expected lift on the 4 Coverage Scorecard pillars.

ALTER TABLE source_candidates ADD COLUMN impact_score INTEGER NOT NULL DEFAULT 0;
ALTER TABLE source_candidates ADD COLUMN impact_rationale TEXT;

CREATE INDEX IF NOT EXISTS idx_source_candidates_impact ON source_candidates(status, impact_score DESC);
