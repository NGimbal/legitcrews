-- Migration 0002: Denormalized business rollups, geographic service areas, and FTS5 full-text search

-- 1. Precomputed counts on businesses (eliminates correlated subqueries in search & place pages)
ALTER TABLE businesses ADD COLUMN license_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE businesses ADD COLUMN active_license_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE businesses ADD COLUMN permit_count INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_businesses_rank ON businesses(permit_count DESC, active_license_count DESC, license_count DESC, legal_name ASC);

-- 2. First-class geographic service areas table
CREATE TABLE IF NOT EXISTS business_service_areas (
  business_id TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  jurisdiction_path TEXT NOT NULL,
  basis TEXT NOT NULL CHECK (basis IN (
    'local_license',
    'permit_activity',
    'hq_location',
    'website_claim',
    'state_license'
  )),
  permit_count_in_area INTEGER NOT NULL DEFAULT 0,
  last_verified_at TEXT NOT NULL,
  PRIMARY KEY (business_id, jurisdiction_path, basis)
);

CREATE INDEX IF NOT EXISTS idx_bsa_place ON business_service_areas(jurisdiction_path, basis, permit_count_in_area DESC);
CREATE INDEX IF NOT EXISTS idx_bsa_biz ON business_service_areas(business_id);

-- 3. Native SQLite FTS5 full-text search index for sub-20ms search + BM25 ranking
CREATE VIRTUAL TABLE IF NOT EXISTS businesses_fts USING fts5(
  business_id UNINDEXED,
  legal_name,
  trades,
  location,
  license_numbers,
  contacts,
  tokenize = 'unicode61 remove_diacritics 2'
);
