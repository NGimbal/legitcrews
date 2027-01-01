-- LegitCrews 4-Layer Provenance & Entity Schema (Cloudflare D1 / SQLite)
-- Designed for 1:1 migration to PostgreSQL once the demo scales.

PRAGMA foreign_keys = ON;

-- 0. Source registry synced from places/**/sources/*.yaml + run history
CREATE TABLE IF NOT EXISTS sources (
  id TEXT PRIMARY KEY,
  jurisdiction_path TEXT NOT NULL,
  name TEXT NOT NULL,
  records TEXT NOT NULL CHECK (records IN ('licenses', 'permits')),
  trades_json TEXT NOT NULL,
  url TEXT NOT NULL,
  parent_url TEXT,
  format TEXT NOT NULL,
  schedule TEXT NOT NULL,
  access TEXT NOT NULL,
  checked TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 0,
  synced_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ingest_runs (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES sources(id),
  started_at TEXT NOT NULL,
  finished_at TEXT,
  status TEXT NOT NULL CHECK (status IN ('running', 'succeeded', 'skipped_unchanged', 'failed')),
  observations_count INTEGER NOT NULL DEFAULT 0,
  extractions_count INTEGER NOT NULL DEFAULT 0,
  claims_count INTEGER NOT NULL DEFAULT 0,
  error_message TEXT
);
CREATE INDEX IF NOT EXISTS idx_ingest_runs_source ON ingest_runs(source_id, started_at DESC);

-- 1. Layer 1: Observations (Immutable Raw Source Documents)
CREATE TABLE IF NOT EXISTS observations (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES sources(id),
  run_id TEXT NOT NULL REFERENCES ingest_runs(id),
  jurisdiction_path TEXT NOT NULL,
  source_kind TEXT NOT NULL CHECK (source_kind IN ('license_source', 'permit_source', 'website_page')),
  url TEXT NOT NULL,
  final_url TEXT,
  http_status INTEGER,
  content_type TEXT,
  content_sha256 TEXT NOT NULL,
  byte_size INTEGER NOT NULL,
  storage_uri TEXT NOT NULL,
  etag TEXT,
  last_modified TEXT,
  observed_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_observations_source_hash ON observations(source_id, content_sha256);
CREATE INDEX IF NOT EXISTS idx_observations_jurisdiction ON observations(jurisdiction_path, observed_at DESC);

-- 2. Layer 2: Extractions (Versioned Structured Records from Observations)
CREATE TABLE IF NOT EXISTS extractions (
  id TEXT PRIMARY KEY,
  observation_id TEXT NOT NULL REFERENCES observations(id),
  record_type TEXT NOT NULL CHECK (record_type IN ('license_record', 'permit_record', 'website_profile', 'discipline_record')),
  extractor_name TEXT NOT NULL,
  extractor_version TEXT NOT NULL,
  source_locator_json TEXT NOT NULL,
  record_sha256 TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  confidence REAL NOT NULL DEFAULT 1.0,
  extracted_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_extractions_obs ON extractions(observation_id);
CREATE INDEX IF NOT EXISTS idx_extractions_hash ON extractions(record_sha256);

-- 3. Layer 3: Claims (Atomic Normalized Facts with Full Provenance)
CREATE TABLE IF NOT EXISTS claims (
  id TEXT PRIMARY KEY,
  extraction_id TEXT NOT NULL REFERENCES extractions(id),
  observation_id TEXT NOT NULL REFERENCES observations(id),
  subject_type TEXT NOT NULL CHECK (subject_type IN ('business', 'contact', 'license', 'permit', 'website')),
  subject_id TEXT,
  predicate TEXT NOT NULL,
  value_text TEXT,
  value_json TEXT,
  authority_rank INTEGER NOT NULL,
  confidence REAL NOT NULL DEFAULT 1.0,
  valid_from TEXT,
  valid_to TEXT,
  observed_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'superseded', 'conflicting', 'retracted'))
);
CREATE INDEX IF NOT EXISTS idx_claims_subject ON claims(subject_type, subject_id, predicate, status);
CREATE INDEX IF NOT EXISTS idx_claims_extraction ON claims(extraction_id);
CREATE INDEX IF NOT EXISTS idx_claims_observation ON claims(observation_id);

-- 4. Layer 4: Canonical Domain Entities (Materialized from Winning Claims)
CREATE TABLE IF NOT EXISTS businesses (
  id TEXT PRIMARY KEY,
  legal_name TEXT NOT NULL,
  normalized_name TEXT NOT NULL,
  dba_names_json TEXT NOT NULL DEFAULT '[]',
  primary_phone TEXT,
  primary_email TEXT,
  primary_domain TEXT,
  hq_address TEXT,
  city TEXT,
  state TEXT,
  zip TEXT,
  trades_json TEXT NOT NULL DEFAULT '[]',
  jurisdictions_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_businesses_norm ON businesses(normalized_name, state);
CREATE INDEX IF NOT EXISTS idx_businesses_phone ON businesses(primary_phone);

CREATE TABLE IF NOT EXISTS contacts (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  normalized_name TEXT NOT NULL,
  primary_phone TEXT,
  primary_email TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contacts_norm ON contacts(normalized_name);

CREATE TABLE IF NOT EXISTS contact_business_links (
  id TEXT PRIMARY KEY,
  contact_id TEXT NOT NULL REFERENCES contacts(id),
  business_id TEXT NOT NULL REFERENCES businesses(id),
  role TEXT NOT NULL CHECK (role IN ('qualifying_party', 'owner', 'officer', 'master_tradesperson', 'permit_applicant', 'salesperson', 'employee')),
  active INTEGER NOT NULL DEFAULT 1,
  supporting_claim_id TEXT REFERENCES claims(id),
  first_seen_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  UNIQUE(contact_id, business_id, role)
);
CREATE INDEX IF NOT EXISTS idx_cbl_business ON contact_business_links(business_id);
CREATE INDEX IF NOT EXISTS idx_cbl_contact ON contact_business_links(contact_id);

CREATE TABLE IF NOT EXISTS licenses (
  id TEXT PRIMARY KEY,
  business_id TEXT REFERENCES businesses(id),
  contact_id TEXT REFERENCES contacts(id),
  jurisdiction_path TEXT NOT NULL,
  source_id TEXT NOT NULL REFERENCES sources(id),
  license_number TEXT NOT NULL,
  normalized_license_number TEXT NOT NULL,
  license_type TEXT,
  trades_json TEXT NOT NULL DEFAULT '[]',
  status TEXT,
  issued_on TEXT,
  expires_on TEXT,
  workers_comp_status TEXT,
  discipline_flag INTEGER NOT NULL DEFAULT 0,
  last_verified_at TEXT NOT NULL,
  UNIQUE(jurisdiction_path, source_id, normalized_license_number)
);
CREATE INDEX IF NOT EXISTS idx_licenses_business ON licenses(business_id);
CREATE INDEX IF NOT EXISTS idx_licenses_lookup ON licenses(jurisdiction_path, normalized_license_number);

CREATE TABLE IF NOT EXISTS permits (
  id TEXT PRIMARY KEY,
  jurisdiction_path TEXT NOT NULL,
  source_id TEXT NOT NULL REFERENCES sources(id),
  permit_number TEXT NOT NULL,
  business_id TEXT REFERENCES businesses(id),
  contact_id TEXT REFERENCES contacts(id),
  license_id TEXT REFERENCES licenses(id),
  is_owner_builder INTEGER NOT NULL DEFAULT 0,
  permit_type TEXT,
  work_description TEXT,
  site_address TEXT,
  city TEXT,
  zip TEXT,
  valuation_usd REAL,
  status TEXT,
  applied_on TEXT,
  issued_on TEXT,
  expires_on TEXT,
  last_seen_at TEXT NOT NULL,
  UNIQUE(jurisdiction_path, source_id, permit_number)
);
CREATE INDEX IF NOT EXISTS idx_permits_business ON permits(business_id);
CREATE INDEX IF NOT EXISTS idx_permits_license ON permits(license_id);
CREATE INDEX IF NOT EXISTS idx_permits_jurisdiction ON permits(jurisdiction_path, issued_on DESC);

CREATE TABLE IF NOT EXISTS websites (
  id TEXT PRIMARY KEY,
  business_id TEXT REFERENCES businesses(id),
  domain TEXT NOT NULL UNIQUE,
  root_url TEXT NOT NULL,
  claimed_licenses_json TEXT NOT NULL DEFAULT '[]',
  claimed_trades_json TEXT NOT NULL DEFAULT '[]',
  service_areas_json TEXT NOT NULL DEFAULT '[]',
  nap_consistent INTEGER,
  license_verified INTEGER,
  last_crawled_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_websites_business ON websites(business_id);
