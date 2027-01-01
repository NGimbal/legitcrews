# Data Architecture & Schema Review

## Product scope and data boundaries

The [directory roadmap](plans/13-directory-to-recommendations.md) governs implementation order. Today the public record flows from source documents through claims to searchable profiles, license status, contact evidence and dated work history. Preserve links to the original source and keep corrections reproducible across imports. A directory record can exist without a score, project association or customer account.

Use the [project membership tables](../migrations/0009_permit_project_grouping.sql) to separate the question of which permits belong together from who performed the work. Use [source coverage](../migrations/0007_permit_events_and_coverage.sql) and [source lifecycle records](plans/05-continual-ingestion-architecture.md) to distinguish missing coverage from a verified absence. The schema below describes the conceptual model. Check migrations for available fields.

Later scores are versioned calculations over the directory. Future briefs, shortlist decisions and voluntary outcome reports belong in separate records with their own retention and access rules. A click, recommendation or hiring outcome cannot become an authoritative licensing claim. Defer those tables until the recommendation pilot.

## 1. Review of Current Repository Schema & Data Approach

The current repository (`src/content.config.ts`, `places/**/index.md`, `places/**/sources/*.yaml`, `places/market.json`) already establishes three strong foundations:

1. **Git as the Source Registry (`places/**/sources/*.yaml`)**:
   - Every source has a permanent, globally unique `id` (enforced at build time in `src/lib/places.ts`), `records` (`licenses` | `permits`), `trades[]`, `url`, optional `parent_url`, `format`, `schedule`, `access` (`unchecked` | `allowed` | `blocked`), `checked` (`opened` | `seen` | `unverified`), `notes`, and `enabled`.
   - The schema strictly prevents enabling a source (`enabled: true`) until `access: allowed` and `checked: opened`. This is an ideal compliance gate for scrapers.
2. **Jurisdiction Hierarchy (`places/<st>/<county>/<city>/index.md`)**:
   - Every place path (`ny/westchester`, `tx/travis/austin`, `fl`) serves as a stable, human-readable **jurisdiction key** (`jurisdiction_path`) that maps cleanly to Census FIPS codes via `src/lib/maps.mjs` (`marketKey`).
3. **Standardized Macro/Local Market Layer (`places/market.json`)**:
   - Versioned (`version: 2`) JSON with an embedded `sources` registry, 6-year Census BPS permits/valuations, FHFA HPI, and optional 5-year ACS housing metrics.

### Source configuration and operational state

Keep reviewed source definitions in the registry. Use the operational database for adapter configuration, discovery candidates, fetch history, watermarks, row counts, errors and audit findings. Link each candidate to a review decision before promoting it into searchable coverage.

---

## 2. Four-Layer Provenance & Entity Architecture

All ingested data (licensing, permitting, and contractor websites) conforms to a strict four-layer pipeline. **No ingestion job writes directly to canonical business/license/permit tables.** Every fact traces back to an immutable raw source document.

```mermaid
flowchart TB
  subgraph L1["Layer 1 — Observations (Immutable Source Documents)"]
    O["observations\n(raw HTTP/file/crawl snapshots in R2/S3 + SHA-256)"]
  end
  subgraph L2["Layer 2 — Extractions (Parser / LLM Output)"]
    E["extractions\n(versioned structured records + source_locator)"]
  end
  subgraph L3["Layer 3 — Claims (Atomic Normalized Facts)"]
    C["claims\n(subject, predicate, value, confidence, authority_rank)"]
  end
  subgraph L4["Layer 4 — Canonical Domain Entities (Materialized)"]
    B["businesses"]
    CT["contacts"]
    CBL["contact_business_links"]
    LIC["licenses"]
    PRM["permits"]
    WEB["websites"]
  end

  O --> E --> C
  C --> B
  C --> CT
  C --> CBL
  C --> LIC
  C --> PRM
  C --> WEB
```

### Layer 1: `observations` (Raw Source Documents)
An **observation** is a single immutable capture of an external artifact: a downloaded CSV file, an ArcGIS/Socrata JSON page, a PDF roster, an HTML portal search result, or a crawled contractor webpage.

- **Payload storage**: Raw bytes live in object storage (Cloudflare R2 / S3) keyed by `sha256` (`s3://legitcrews-obs/{sha256[0:2]}/{sha256}`). Deduplication by `content_sha256` avoids re-extracting unchanged daily files.
- **Core columns**:
  - `id` (`uuid` PK)
  - `source_id` (`text`, FK to synced `sources.id` from Git, or `'web-crawl'` for contractor sites)
  - `run_id` (`uuid`, FK to `ingest_runs.id`)
  - `jurisdiction_path` (`text`, e.g. `fl`, `il/cook/chicago`)
  - `source_kind` (`enum`: `license_source`, `permit_source`, `website_page`)
  - `url` (`text`), `final_url` (`text`), `http_status` (`int`)
  - `content_type` (`text`), `content_sha256` (`char(64)`), `byte_size` (`bigint`)
  - `storage_uri` (`text`)
  - `etag` (`text`), `last_modified` (`timestamptz`)
  - `observed_at` (`timestamptz` NOT NULL)

### Layer 2: `extractions` (Structured Records from Observations)
An **extraction** represents one structured record parsed out of an observation (e.g., one CSV row, one ArcGIS feature, one PDF table row, or one structured webpage extraction).

- **Versioned & replayable**: Storing `extractor_name` and `extractor_version` lets us fix a parser bug or upgrade an LLM extraction prompt and replay against stored `observations` without re-scraping government servers.
- **Core columns**:
  - `id` (`uuid` PK)
  - `observation_id` (`uuid` NOT NULL, FK → `observations.id`)
  - `record_type` (`enum`: `license_record`, `permit_record`, `website_profile`, `discipline_record`)
  - `extractor_name` (`text`), `extractor_version` (`text`)
  - `source_locator` (`jsonb` — e.g. `{"row": 14203}`, `{"page": 4, "table": 1, "row": 12}`, `{"objectid": 89122}`, `{"css": "footer"}`)
  - `record_sha256` (`char(64)` — hash of canonicalized extracted JSON for change detection)
  - `payload` (`jsonb` NOT NULL — raw extracted fields preserving original column names)
  - `confidence` (`numeric(4,3)` — `1.000` for deterministic CSV/API, `0.000–0.999` for PDF/OCR/LLM)
  - `extracted_at` (`timestamptz` NOT NULL)

### Layer 3: `claims` (Atomic Normalized Facts with Full Provenance)
A **claim** is a single normalized assertion derived from an `extraction` (and transitively linked to its `observation`). Separating claims from canonical tables lets multiple sources disagree transparently (e.g., a contractor's website claims an active license while the state board says expired, or a permit lists a newer phone number than the 2-year-old license filing).

- **Authority hierarchy (`authority_rank`)**:
  1. `100` — Primary state/county/city licensing board API or bulk file (`records: licenses`)
  2. `90` — Primary licensing board portal / official PDF roster
  3. `75` — Official municipal building permit dataset (`records: permits`)
  4. `50` — Contractor's own website (`website_page`)
  5. `30` — Third-party directory / inferred enrichment
- **Core columns**:
  - `id` (`uuid` PK)
  - `extraction_id` (`uuid` NOT NULL, FK → `extractions.id`)
  - `observation_id` (`uuid` NOT NULL, FK → `observations.id` — denormalized for fast provenance queries)
  - `subject_type` (`enum`: `business`, `contact`, `license`, `permit`, `website`)
  - `subject_id` (`uuid` — resolved canonical entity ID, nullable until resolution completes)
  - `predicate` (`text` NOT NULL — e.g. `legal_name`, `dba_name`, `phone`, `email`, `street_address`, `license_status`, `license_expiration`, `bond_amount`, `workers_comp_status`, `claimed_license_number`, `service_trade`)
  - `value_text` (`text`), `value_json` (`jsonb`)
  - `authority_rank` (`smallint` NOT NULL)
  - `confidence` (`numeric(4,3)` NOT NULL)
  - `valid_from` (`date`), `valid_to` (`date`)
  - `observed_at` (`timestamptz` NOT NULL)
  - `status` (`enum`: `active`, `superseded`, `conflicting`, `retracted`)

### Layer 4: Canonical Domain Entities (Materialized Projections)

Canonical entities are maintained by deterministic **Entity Resolution** and **Survivorship** rules over active `claims`:

| Table | Purpose | Natural / Resolution Keys |
| --- | --- | --- |
| `businesses` | Canonical contractor or trade company (`legal_name`, `dba_names[]`, `normalized_name`, `primary_phone`, `primary_email`, `primary_domain`, `hq_address`, `trades[]`, `jurisdictions[]`) | State/local `(jurisdiction_path, license_number)` match → normalized phone/domain match → fuzzy `(normalized_name, city/zip)` match |
| `contacts` | Individual person (`full_name`, `normalized_name`, `phones[]`, `emails[]`, `individual_license_numbers[]`) | Individual trade license number (master electrician/plumber/qualifying party) → `(normalized_name, business_id)` |
| `contact_business_links` | Many-to-many typed links between `contacts` and `businesses` (`role`: `qualifying_party`, `owner`, `officer`, `master_tradesperson`, `permit_applicant`, `salesperson`; `active`, `first_seen_at`, `last_seen_at`, `supporting_claim_id`) | `(contact_id, business_id, role)` |
| `licenses` | Authoritative government trade license or registration (`business_id`, `contact_id`, `jurisdiction_path`, `source_id`, `license_number`, `license_type`, `trades[]`, `status`, `issued_on`, `expires_on`, `bond_status`, `insurance_status`, `workers_comp_status`, `discipline_flag`, `last_verified_at`) | `(jurisdiction_path, source_id, normalized_license_number)` |
| `permits` | Issued/applied building or trade permit (`jurisdiction_path`, `source_id`, `permit_number`, `business_id`, `contact_id`, `license_id`, `permit_type`, `trades[]`, `work_description`, `site_address`, `parcel_id`, `valuation_usd`, `status`, `applied_on`, `issued_on`, `finaled_on`) | `(jurisdiction_path, source_id, permit_number)` |
| `websites` | Contractor web presence (`business_id`, `domain`, `root_url`, `cms_or_stack`, `claimed_licenses[]`, `claimed_trades[]`, `service_areas[]`, `nap_consistent`, `license_verified`, `last_crawled_at`) | `registrable_domain` (eTLD+1) |

---

## 3. Survivorship, Conflict Detection & Auditability

1. **Deterministic survivorship**: For single-valued canonical fields (e.g., `licenses.status`, `businesses.hq_address`), the winning claim is chosen by `(authority_rank DESC, observed_at DESC, confidence DESC)`.
2. **Cross-source verification (core LegitCrews value)**:
   - When a contractor's website (`authority_rank = 50`) emits a `claimed_license_number` claim, a verification job joins it against `licenses` (`authority_rank = 100`).
   - Mismatches (fake number, expired license, wrong business name, or suspended status) are recorded explicitly as `conflicting` claims rather than silently overwritten.
3. **Zero-downtime reprocessing**: Because `observations` are immutable in object storage and `extractions` are versioned, schema changes or improved normalizers can rebuild `claims` and canonical projections deterministically without hitting government portals again.
