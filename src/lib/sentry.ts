import * as Sentry from '@sentry/react';

export function initSentry() {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return;

  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV ?? 'development',
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    release: process.env.npm_package_version,
    ignoreErrors: [
      'ResizeObserver loop limit exceeded',
      'Network request failed',
    ],
  });
}

export { Sentry };
