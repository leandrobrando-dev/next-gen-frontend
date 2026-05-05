-- ClickHouse behavioral events schema
-- Partitioned by month for efficient range queries
-- MergeTree for high-throughput ingestion (100K events/sec target)

CREATE TABLE IF NOT EXISTS behavioral_events
(
    tenant_id        UUID,
    session_id       String,
    user_hash        String DEFAULT '',      -- hashed for ACI identity-linked tier
    component_id     String DEFAULT '',
    page_slug        String DEFAULT '',
    event_type       LowCardinality(String), -- 'view' | 'click' | 'hover' | 'scroll' | 'purchase' | 'add_to_cart'
    payload          String DEFAULT '{}',   -- JSON string
    occurred_at      DateTime64(3, 'UTC'),
    consent_tier     LowCardinality(String) DEFAULT 'aggregate', -- 'aggregate' | 'identity'
    source           LowCardinality(String) DEFAULT 'native',     -- 'native' | 'import'
    import_job_id    String DEFAULT ''
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(occurred_at)
ORDER BY (tenant_id, occurred_at, session_id)
TTL occurred_at + INTERVAL 2 YEAR
SETTINGS index_granularity = 8192;

-- Materialized view: per-page session aggregates (for Intelligence Score)
CREATE MATERIALIZED VIEW IF NOT EXISTS page_session_counts_mv
ENGINE = SummingMergeTree()
PARTITION BY toYYYYMM(date)
ORDER BY (tenant_id, page_slug, date)
AS
SELECT
    tenant_id,
    page_slug,
    toDate(occurred_at)          AS date,
    countDistinct(session_id)    AS sessions,
    count()                      AS events
FROM behavioral_events
GROUP BY tenant_id, page_slug, date;

-- Materialized view: per-component engagement
CREATE MATERIALIZED VIEW IF NOT EXISTS component_engagement_mv
ENGINE = SummingMergeTree()
PARTITION BY toYYYYMM(date)
ORDER BY (tenant_id, component_id, event_type, date)
AS
SELECT
    tenant_id,
    component_id,
    event_type,
    toDate(occurred_at) AS date,
    count()             AS events
FROM behavioral_events
WHERE component_id != ''
GROUP BY tenant_id, component_id, event_type, date;

-- Materialized view: experiment metrics (for A/B test significance)
CREATE MATERIALIZED VIEW IF NOT EXISTS experiment_metrics_mv
ENGINE = SummingMergeTree()
ORDER BY (tenant_id, experiment_id, variant, metric_name, date)
AS
SELECT
    tenant_id,
    JSONExtractString(payload, 'experiment_id')  AS experiment_id,
    JSONExtractString(payload, 'variant')        AS variant,
    JSONExtractString(payload, 'metric_name')    AS metric_name,
    toDate(occurred_at)                          AS date,
    count()                                      AS n,
    sum(JSONExtractFloat(payload, 'value'))      AS total_value
FROM behavioral_events
WHERE event_type = 'experiment_conversion'
  AND JSONHas(payload, 'experiment_id')
GROUP BY tenant_id, experiment_id, variant, metric_name, date;

-- CLV signals table (identity-linked tier only)
CREATE TABLE IF NOT EXISTS clv_signals
(
    tenant_id    UUID,
    user_hash    String,
    event_type   LowCardinality(String),  -- 'purchase' | 'repeat_purchase' | 'high_value_session'
    amount       Decimal64(2) DEFAULT 0,
    currency     LowCardinality(String) DEFAULT 'USD',
    occurred_at  DateTime64(3, 'UTC'),
    consent_tier LowCardinality(String) DEFAULT 'identity'
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(occurred_at)
ORDER BY (tenant_id, user_hash, occurred_at)
TTL occurred_at + INTERVAL 2 YEAR;

-- GDPR erasure tracking: when a user requests deletion, log here
CREATE TABLE IF NOT EXISTS gdpr_erasure_log
(
    tenant_id    UUID,
    user_hash    String,
    requested_at DateTime64(3, 'UTC'),
    completed_at Nullable(DateTime64(3, 'UTC')),
    rows_deleted UInt64 DEFAULT 0
)
ENGINE = MergeTree()
ORDER BY (tenant_id, user_hash, requested_at);
