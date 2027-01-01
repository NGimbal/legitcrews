-- Migration 0007: Plan 09 permit event/project structure + source coverage tracking
-- Ensures every multi-state ingestion preserves parent jobs, distinct sites, roles,
-- dated events, and complete-window coverage metadata from the first scrape.

ALTER TABLE permits ADD COLUMN parent_job_number TEXT;
ALTER TABLE permits ADD COLUMN event_type TEXT NOT NULL DEFAULT 'issued';
ALTER TABLE permits ADD COLUMN contractor_role TEXT;
ALTER TABLE permits ADD COLUMN trade_slug TEXT;
ALTER TABLE permits ADD COLUMN site_key TEXT;
ALTER TABLE permits ADD COLUMN observation_id TEXT REFERENCES observations(id);

CREATE INDEX IF NOT EXISTS idx_permits_parent_job ON permits(jurisdiction_path, parent_job_number);
CREATE INDEX IF NOT EXISTS idx_permits_site_key ON permits(jurisdiction_path, site_key);

CREATE TABLE IF NOT EXISTS source_coverage (
  source_id TEXT NOT NULL REFERENCES sources(id),
  jurisdiction_path TEXT NOT NULL,
  records TEXT NOT NULL CHECK (records IN ('licenses', 'permits')),
  source_total_rows INTEGER,
  ingested_rows INTEGER NOT NULL DEFAULT 0,
  date_min TEXT,
  date_max TEXT,
  is_complete_window INTEGER NOT NULL DEFAULT 0,
  license_match_rate REAL,
  known_gaps TEXT,
  last_checked_at TEXT NOT NULL,
  PRIMARY KEY (source_id, jurisdiction_path)
);
