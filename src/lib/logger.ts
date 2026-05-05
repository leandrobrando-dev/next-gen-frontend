type LogLevel = 'debug' | 'info' | 'warn' | 'error';

type LogPayload = Record<string, unknown>;

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  service: 'next-gen-frontend';
  [key: string]: unknown;
}

const AXIOM_DATASET = process.env.AXIOM_DATASET ?? 'next-gen-frontend';
const AXIOM_TOKEN = process.env.AXIOM_TOKEN;

async function ship(entry: LogEntry) {
  if (!AXIOM_TOKEN) return;
  try {
    await fetch(`https://api.axiom.co/v1/datasets/${AXIOM_DATASET}/ingest`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${AXIOM_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([entry]),
    });
  } catch {
    // never throw from logger
  }
}

function buildEntry(level: LogLevel, message: string, payload: LogPayload): LogEntry {
  return {
    level,
    message,
    timestamp: new Date().toISOString(),
    service: 'next-gen-frontend',
    ...payload,
  };
}

export const logger = {
  debug(message: string, payload: LogPayload = {}) {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(`[DEBUG] ${message}`, payload);
    }
    void ship(buildEntry('debug', message, payload));
  },
  info(message: string, payload: LogPayload = {}) {
    console.info(`[INFO] ${message}`, payload);
    void ship(buildEntry('info', message, payload));
  },
  warn(message: string, payload: LogPayload = {}) {
    console.warn(`[WARN] ${message}`, payload);
    void ship(buildEntry('warn', message, payload));
  },
  error(message: string, payload: LogPayload = {}) {
    console.error(`[ERROR] ${message}`, payload);
    void ship(buildEntry('error', message, payload));
  },
};
