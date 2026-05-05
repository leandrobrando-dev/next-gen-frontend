import type { BehavioralEvent } from '../lib/analytics/types';

const CLICKHOUSE_URL = process.env.CLICKHOUSE_URL ?? '';
const CLICKHOUSE_USER = process.env.CLICKHOUSE_USER ?? 'default';
const CLICKHOUSE_PASSWORD = process.env.CLICKHOUSE_PASSWORD ?? '';
const CLICKHOUSE_DATABASE = process.env.CLICKHOUSE_DATABASE ?? 'nextgen';

export async function insertEvents(events: BehavioralEvent[]): Promise<void> {
  if (!CLICKHOUSE_URL || events.length === 0) return;

  const rows = events.map((e) =>
    JSON.stringify({
      tenant_id: e.tenantId,
      session_id: e.sessionId,
      user_hash: e.userHash ?? '',
      component_id: e.componentId ?? '',
      page_slug: e.pageSlug,
      event_type: e.eventType,
      payload: JSON.stringify(e.payload ?? {}),
      occurred_at: (e.occurredAt ?? new Date()).toISOString(),
      consent_tier: e.consentTier ?? 'aggregate',
      source: 'native',
    })
  );

  const body = rows.join('\n');
  const url = `${CLICKHOUSE_URL}/?query=INSERT+INTO+${CLICKHOUSE_DATABASE}.behavioral_events+FORMAT+JSONEachRow`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${Buffer.from(`${CLICKHOUSE_USER}:${CLICKHOUSE_PASSWORD}`).toString('base64')}`,
    },
    body,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`ClickHouse insert failed: ${response.status} ${text}`);
  }
}

export async function queryClickHouse<T>(sql: string): Promise<T[]> {
  if (!CLICKHOUSE_URL) return [];

  const url = `${CLICKHOUSE_URL}/?database=${CLICKHOUSE_DATABASE}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${CLICKHOUSE_USER}:${CLICKHOUSE_PASSWORD}`).toString('base64')}`,
      'Content-Type': 'text/plain',
    },
    body: `${sql} FORMAT JSONEachRow`,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`ClickHouse query failed: ${response.status} ${text}`);
  }

  const text = await response.text();
  return text
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line) as T);
}

export async function getQualifiedSessionCount(
  tenantId: string,
  pageSlug: string,
  days = 30
): Promise<number> {
  const rows = await queryClickHouse<{ sessions: number }>(
    `SELECT sum(sessions) AS sessions
     FROM page_session_counts_mv
     WHERE tenant_id = '${tenantId}'
       AND page_slug = '${pageSlug}'
       AND date >= today() - ${days}`
  );
  return rows[0]?.sessions ?? 0;
}

export async function eraseUserData(tenantId: string, userHash: string): Promise<number> {
  const tables = ['behavioral_events', 'clv_signals'];
  let totalDeleted = 0;
  for (const table of tables) {
    await fetch(
      `${CLICKHOUSE_URL}/?database=${CLICKHOUSE_DATABASE}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${CLICKHOUSE_USER}:${CLICKHOUSE_PASSWORD}`).toString('base64')}`,
          'Content-Type': 'text/plain',
        },
        body: `ALTER TABLE ${table} DELETE WHERE tenant_id = '${tenantId}' AND user_hash = '${userHash}'`,
      }
    );
    totalDeleted++;
  }
  return totalDeleted;
}
