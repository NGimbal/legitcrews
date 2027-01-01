-- Migration 0004: Domain registration recency (RDAP / WHOIS) on websites
ALTER TABLE websites ADD COLUMN registered_on TEXT;
ALTER TABLE websites ADD COLUMN expires_on TEXT;
ALTER TABLE websites ADD COLUMN registrar TEXT;
ALTER TABLE websites ADD COLUMN whois_checked_at TEXT;
