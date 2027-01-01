-- Migration 0011: Project type on every permit + covering indexes for directory search
-- Search counts and prices each crew's permits over a rolling 12 months, so those numbers are
-- computed live. These indexes let D1 answer from the index without opening the permit rows.
--
-- `project_type` is a generated column: every ingest path and the daily cron get it with no backfill.
-- It can't be written to, so exports must leave it out. To change a rule, drop both indexes and the
-- column, then add them again. Keep the slugs in step with PROJECT_TYPES in worker/directory.js.
--
-- The value index skips permits under $100: filers type $1 when they don't give a value.
-- Keep that floor in step with MIN_REAL_VALUE in worker/directory.js.
--
-- First match wins. Electrical, plumbing and mechanical permits only leave their own bucket for a
-- clear bigger job (solar, new building, kitchen or bath, addition).

ALTER TABLE permits ADD COLUMN project_type TEXT GENERATED ALWAYS AS (
  CASE
    WHEN permit_type LIKE '%solar%' OR work_description LIKE '%solar%' OR work_description LIKE '%photovoltaic%' THEN 'solar'
    WHEN permit_type LIKE '%elevator%' THEN 'elevator'
    WHEN permit_type LIKE '%scaffold%' OR permit_type LIKE 'sidewalk shed%' OR permit_type LIKE 'construction fence%' OR permit_type LIKE 'protection and mech%' THEN 'scaffold-shed'
    WHEN permit_type LIKE '%demolition%' OR permit_type LIKE '%raze%' OR permit_type LIKE 'tearout%' THEN 'demolition'
    WHEN permit_type LIKE 'sign' OR permit_type LIKE '%- sign' OR permit_type LIKE '%special sign' OR permit_type LIKE '%awning%' OR permit_type LIKE 'billboard%' THEN 'sign-awning'
    WHEN permit_type LIKE '%sprinkler%' OR permit_type LIKE '%standpipe%' THEN 'fire-protection'
    WHEN permit_type LIKE '%foundation%' OR permit_type LIKE '%excavation%' OR permit_type LIKE 'earth work%' OR permit_type LIKE '%shoring%' OR permit_type LIKE '%retaining wall%' THEN 'foundation'
    WHEN permit_type LIKE '%new building%' OR work_description LIKE '%new building%' OR work_description LIKE '%construction of a new%' OR work_description LIKE '%construction of new%' OR work_description LIKE '%erect new%' OR work_description LIKE '%erect a new%' OR work_description LIKE '%proposed new%family%' OR work_description LIKE '%nb application%' THEN 'new-building'
    WHEN (work_description LIKE '%kitchen%' AND work_description NOT LIKE '%hood%' AND work_description NOT LIKE '%exhaust%') OR work_description LIKE '%bathroom%' OR work_description LIKE '%bath remodel%' THEN 'kitchen-bath'
    WHEN work_description LIKE '%enlargement%' OR work_description LIKE '%rear addition%' OR work_description LIKE '%story addition%' OR work_description LIKE '%addition to existing%' OR work_description LIKE '%rear extension%' THEN 'addition'
    WHEN permit_type LIKE '%electrical%' THEN 'electrical'
    WHEN permit_type LIKE '%plumbing%' THEN 'plumbing'
    WHEN permit_type LIKE '%mechanical%' OR permit_type LIKE 'heating%' OR permit_type LIKE 'boiler%' THEN 'heating-cooling'
    WHEN permit_type LIKE '%green roof%' OR work_description LIKE '%roofing%' OR work_description LIKE '%reroof%' OR work_description LIKE '%re-roof%' OR work_description LIKE '%roof replacement%' OR work_description LIKE '%new roof%' OR work_description LIKE '%replace roof%' OR work_description LIKE '%roof repair%' OR work_description LIKE '%shingle%' OR work_description LIKE '%tear off%' THEN 'roofing'
    WHEN permit_type LIKE '%- deck' OR permit_type LIKE '%- fence' OR permit_type LIKE 'fendrive%' OR permit_type LIKE '%- garage' OR permit_type LIKE 'garshed%' OR permit_type LIKE '%- shed' OR permit_type LIKE '%swim%' OR work_description LIKE '%porch%' OR work_description LIKE '%wood deck%' OR work_description LIKE '%new deck%' OR work_description LIKE '%rear deck%' OR work_description LIKE '%patio%' OR work_description LIKE '%swimming pool%' THEN 'outdoor'
    WHEN work_description LIKE '%facade%' OR work_description LIKE '%fisp%' OR work_description LIKE '%parapet%' OR work_description LIKE '%siding%' THEN 'exterior'
    WHEN work_description LIKE '%renovat%' OR work_description LIKE '%remodel%' OR work_description LIKE '%interior%' OR work_description LIKE '%partition%' OR work_description LIKE '%fit-out%' OR work_description LIKE '%fit out%' OR work_description LIKE '%buildout%' OR work_description LIKE '%build-out%' OR permit_type LIKE 'intbldout%' OR permit_type LIKE '%tenant layout%' THEN 'renovation'
    WHEN work_description LIKE '%window%' OR work_description LIKE '%masonry%' OR work_description LIKE '%brick%' OR work_description LIKE '%pointing%' OR work_description LIKE '%stucco%' THEN 'exterior'
    ELSE 'other'
  END
) VIRTUAL;

CREATE INDEX IF NOT EXISTS idx_permits_directory ON permits(business_id, issued_on, jurisdiction_path, project_type, trade_slug, city, valuation_usd);
CREATE INDEX IF NOT EXISTS idx_permits_directory_value ON permits(business_id, valuation_usd, issued_on, jurisdiction_path, project_type, trade_slug, city) WHERE valuation_usd >= 100;
