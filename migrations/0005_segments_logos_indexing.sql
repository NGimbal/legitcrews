-- Migration 0005: Work segments (residential/commercial/industrial/public-work),
-- permit summary stats, selective SEO indexing flag, and contractor website logos.

ALTER TABLE businesses ADD COLUMN segments_json TEXT NOT NULL DEFAULT '[]';
ALTER TABLE businesses ADD COLUMN permit_summary_json TEXT;
ALTER TABLE businesses ADD COLUMN is_indexable INTEGER NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS idx_businesses_indexable ON businesses(is_indexable);

ALTER TABLE websites ADD COLUMN logo_url TEXT;
