-- Migration 0009: Plan 12 — Permit-to-Project Grouping Schema
-- Adds permit-level site/reference evidence columns and the 5 core project grouping tables:
-- properties, projects (+ project_properties), project_permits, project_participants, project_decisions.

ALTER TABLE permits ADD COLUMN parent_ref_origin TEXT;
ALTER TABLE permits ADD COLUMN original_issued_on TEXT;
ALTER TABLE permits ADD COLUMN building_id TEXT;
ALTER TABLE permits ADD COLUMN unit_number TEXT;
ALTER TABLE permits ADD COLUMN work_area TEXT;
ALTER TABLE permits ADD COLUMN raw_address TEXT;
ALTER TABLE permits ADD COLUMN source_locator_json TEXT;

CREATE INDEX IF NOT EXISTS idx_permits_building ON permits(jurisdiction_path, building_id);
CREATE INDEX IF NOT EXISTS idx_permits_parent_origin ON permits(jurisdiction_path, parent_ref_origin);

CREATE TABLE IF NOT EXISTS properties (
  id TEXT PRIMARY KEY,
  jurisdiction_path TEXT NOT NULL,
  parcel_id TEXT,
  building_id TEXT,
  normalized_address TEXT,
  raw_address_aliases_json TEXT NOT NULL DEFAULT '[]',
  city TEXT,
  zip TEXT,
  property_type TEXT,
  geo_confidence TEXT NOT NULL DEFAULT 'unknown',
  site_lat REAL,
  site_lng REAL,
  site_key TEXT NOT NULL,
  evidence_observation_id TEXT REFERENCES observations(id),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (jurisdiction_path, site_key)
);

CREATE INDEX IF NOT EXISTS idx_properties_parcel ON properties(jurisdiction_path, parcel_id);
CREATE INDEX IF NOT EXISTS idx_properties_building ON properties(jurisdiction_path, building_id);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  jurisdiction_path TEXT NOT NULL,
  primary_property_id TEXT REFERENCES properties(id),
  issuing_system TEXT NOT NULL,
  official_job_number TEXT,
  scope_summary TEXT,
  first_event_on TEXT,
  last_event_on TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  grouping_method TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_projects_official_job
  ON projects(jurisdiction_path, issuing_system, official_job_number)
  WHERE official_job_number IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_projects_property ON projects(primary_property_id, first_event_on);
CREATE INDEX IF NOT EXISTS idx_projects_jurisdiction ON projects(jurisdiction_path, grouping_method);

CREATE TABLE IF NOT EXISTS project_properties (
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  is_primary INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (project_id, property_id)
);

CREATE TABLE IF NOT EXISTS project_permits (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  permit_id TEXT NOT NULL REFERENCES permits(id) ON DELETE CASCADE,
  full_filing_number TEXT,
  decision TEXT NOT NULL CHECK (decision IN ('confirmed', 'candidate', 'rejected', 'superseded')),
  method TEXT NOT NULL,
  evidence_tier TEXT NOT NULL CHECK (evidence_tier IN ('official', 'corroborated', 'weak')),
  rule_version TEXT NOT NULL DEFAULT 'v1',
  supporting_extraction_ids_json TEXT NOT NULL DEFAULT '[]',
  reasons_json TEXT NOT NULL DEFAULT '[]',
  reviewed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (project_id, permit_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_project_permits_one_confirmed
  ON project_permits(permit_id)
  WHERE decision = 'confirmed';
CREATE INDEX IF NOT EXISTS idx_project_permits_project_decision ON project_permits(project_id, decision);
CREATE INDEX IF NOT EXISTS idx_project_permits_permit_decision ON project_permits(permit_id, decision);

CREATE TABLE IF NOT EXISTS project_participants (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  permit_id TEXT NOT NULL REFERENCES permits(id) ON DELETE CASCADE,
  business_id TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  role TEXT,
  trade_slug TEXT,
  first_issued_on TEXT,
  last_event_on TEXT,
  evidence_ids_json TEXT NOT NULL DEFAULT '[]',
  match_method TEXT,
  verification_state TEXT NOT NULL DEFAULT 'candidate' CHECK (verification_state IN ('confirmed', 'candidate', 'disputed', 'rejected')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (project_id, permit_id, business_id)
);

CREATE INDEX IF NOT EXISTS idx_project_participants_biz_project ON project_participants(business_id, project_id);
CREATE INDEX IF NOT EXISTS idx_project_participants_project_state ON project_participants(project_id, verification_state);

CREATE TABLE IF NOT EXISTS project_decisions (
  id TEXT PRIMARY KEY,
  permit_id TEXT REFERENCES permits(id) ON DELETE SET NULL,
  previous_project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  replacement_project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  action TEXT NOT NULL CHECK (action IN ('confirm', 'reject', 'merge', 'split', 'reverse', 'reassign')),
  reason TEXT,
  actor TEXT NOT NULL,
  source_evidence_json TEXT NOT NULL DEFAULT '{}',
  decided_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_project_decisions_permit ON project_decisions(permit_id, decided_at);
