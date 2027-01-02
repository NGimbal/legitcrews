-- Migration 0012: Plan 11 Assessor Property Facts on `properties`
-- Enables Project Match filtering by building vintage (`built_year`), size (`floor_area_sq_ft`),
-- unit count, stories, heating type, and authoritative assessor property classification.

ALTER TABLE properties ADD COLUMN built_year INTEGER;
ALTER TABLE properties ADD COLUMN remodeled_year INTEGER;
ALTER TABLE properties ADD COLUMN floor_area_sq_ft INTEGER;
ALTER TABLE properties ADD COLUMN units_count INTEGER;
ALTER TABLE properties ADD COLUMN stories REAL;
ALTER TABLE properties ADD COLUMN heating_type TEXT;
ALTER TABLE properties ADD COLUMN assessor_use_code TEXT;
ALTER TABLE properties ADD COLUMN assessor_source_id TEXT;
ALTER TABLE properties ADD COLUMN assessor_updated_at TEXT;

CREATE INDEX IF NOT EXISTS idx_properties_built_year ON properties(jurisdiction_path, built_year);
CREATE INDEX IF NOT EXISTS idx_properties_type_area ON properties(jurisdiction_path, property_type, floor_area_sq_ft);
