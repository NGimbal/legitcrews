-- Migration 0008: Plans 07/08/10/11 scoring evidence fields
-- Preserves register independence (Plan 07), full filing & match method (Plans 07/08),
-- parcel/geo confidence/coordinates (Plans 10/11), and permit-level property type (Plan 11).

ALTER TABLE sources ADD COLUMN register_origin_id TEXT;

ALTER TABLE permits ADD COLUMN full_filing_number TEXT;
ALTER TABLE permits ADD COLUMN match_method TEXT;
ALTER TABLE permits ADD COLUMN parcel_id TEXT;
ALTER TABLE permits ADD COLUMN geo_confidence TEXT;
ALTER TABLE permits ADD COLUMN site_lat REAL;
ALTER TABLE permits ADD COLUMN site_lng REAL;
ALTER TABLE permits ADD COLUMN property_type TEXT;

CREATE INDEX IF NOT EXISTS idx_permits_parcel ON permits(jurisdiction_path, parcel_id);
CREATE INDEX IF NOT EXISTS idx_permits_match_method ON permits(business_id, match_method);
