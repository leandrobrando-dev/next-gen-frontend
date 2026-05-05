import type { BehavioralEvent, ConsentTier } from './types';
import { hasAggregateConsent, hasIdentityConsent } from './consent';

const INGEST_ENDPOINT = '/api/events/ingest';
const QUEUE_KEY = 'nextgen_event_queue';
const FLUSH_INTERVAL_MS = 5000;
const MAX_BATCH_SIZE = 50;

let flushTimer: ReturnType<typeof setTimeout> | null = null;

function getQueue(): BehavioralEvent[] {
  try {
    return JSON.parse(sessionStorage.getItem(QUEUE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function setQueue(queue: BehavioralEvent[]): void {
  sessionStorage.setItem(QUEUE_KEY, JSON.stringify(queue.slice(-200)));
}

function resolveConsentTier(): ConsentTier {
  if (hasIdentityConsent()) return 'identity';
  if (hasAggregateConsent()) return 'aggregate';
  return 'none';
}

export function track(event: Omit<BehavioralEvent, 'consentTier'>): void {
  const tier = resolveConsentTier();
  if (tier === 'none') return;

  const enriched: BehavioralEvent = {
    ...event,
    consentTier: tier,
    userHash: tier === 'identity' ? event.userHash : undefined,
    occurredAt: event.occurredAt ?? new Date(),
  };

  const queue = getQueue();
  queue.push(enriched);
  setQueue(queue);

  scheduleFlush();
}

function scheduleFlush(): void {
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flush();
  }, FLUSH_INTERVAL_MS);
}

export async function flush(): Promise<void> {
  const queue = getQueue();
  if (queue.length === 0) return;

  const batch = queue.splice(0, MAX_BATCH_SIZE);
  setQueue(queue);

  try {
    await fetch(INGEST_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ events: batch }),
      keepalive: true,
    });
  } catch {
    const current = getQueue();
    setQueue([...batch, ...current]);
  }
}

export function flushOnUnload(): void {
  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void flush();
  });
  window.addEventListener('beforeunload', () => void flush());
}
