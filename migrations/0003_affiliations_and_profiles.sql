-- Migration 0003: Affiliated businesses (recorded without collapsing) + external platform profiles
-- Supports: Yelp, Thumbtack, Angi, BuildZoom, Google Business Profile, Trustpilot, Instagram, Facebook, LinkedIn, BBB, Houzz

CREATE TABLE IF NOT EXISTS business_affiliations (
  business_id_a TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  business_id_b TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  basis TEXT NOT NULL CHECK (basis IN ('shared_phone', 'shared_contact', 'shared_address')),
  evidence TEXT,
  created_at TEXT NOT NULL,
  PRIMARY KEY (business_id_a, business_id_b, basis)
);
CREATE INDEX IF NOT EXISTS idx_affil_a ON business_affiliations(business_id_a);
CREATE INDEX IF NOT EXISTS idx_affil_b ON business_affiliations(business_id_b);

CREATE TABLE IF NOT EXISTS business_profiles (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN (
    'yelp', 'thumbtack', 'angi', 'buildzoom', 'google_business',
    'trustpilot', 'instagram', 'facebook', 'linkedin', 'bbb',
    'houzz', 'nextdoor', 'youtube', 'x'
  )),
  url TEXT NOT NULL,
  source_kind TEXT NOT NULL CHECK (source_kind IN ('website_outbound', 'web_search')),
  observation_id TEXT REFERENCES observations(id),
  verified INTEGER NOT NULL DEFAULT 0,
  discovered_at TEXT NOT NULL,
  UNIQUE(business_id, platform, url)
);
CREATE INDEX IF NOT EXISTS idx_profiles_business ON business_profiles(business_id);
CREATE INDEX IF NOT EXISTS idx_profiles_platform ON business_profiles(platform);
