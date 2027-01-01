-- Migration 0010: Source Catalog Lifecycle, Auto-Discovery Candidates, and Integrity Audit Logs
-- Supports continuous multi-loop ingestion on Cloudflare Workers + D1 and async job review UIs.

ALTER TABLE sources ADD COLUMN lifecycle_status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE sources ADD COLUMN adapter_type TEXT;
ALTER TABLE sources ADD COLUMN adapter_config_json TEXT;
ALTER TABLE sources ADD COLUMN watermark_field TEXT;
ALTER TABLE sources ADD COLUMN last_watermark TEXT;
ALTER TABLE sources ADD COLUMN consecutive_failures INTEGER NOT NULL DEFAULT 0;
ALTER TABLE sources ADD COLUMN last_error TEXT;

CREATE TABLE IF NOT EXISTS source_candidates (
  id TEXT PRIMARY KEY,
  jurisdiction_path TEXT NOT NULL,
  host_platform TEXT NOT NULL, -- 'socrata', 'arcgis', 'csv', 'web'
  records_guess TEXT NOT NULL, -- 'licenses', 'permits', 'corporate', 'unknown'
  title TEXT NOT NULL,
  url TEXT NOT NULL UNIQUE,
  parent_url TEXT,
  row_count_estimate INTEGER,
  last_modified_remote TEXT,
  fields_preview_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'discovered' CHECK (status IN ('discovered', 'vetted', 'promoted', 'rejected', 'duplicate')),
  notes TEXT,
  discovered_at TEXT NOT NULL,
  reviewed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_source_candidates_status ON source_candidates(status, jurisdiction_path);

CREATE TABLE IF NOT EXISTS integrity_audits (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL, -- e.g. 'ny+dc', 'all'
  status TEXT NOT NULL CHECK (status IN ('pass', 'warn', 'fail')),
  summary_json TEXT NOT NULL,
  findings_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_integrity_audits_created ON integrity_audits(created_at DESC);
