import type { ConsentState } from './types';

const CONSENT_KEY = 'nextgen_consent';

export function getConsent(): ConsentState {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return { aggregate: false, identity: false, updatedAt: '' };
    return JSON.parse(raw) as ConsentState;
  } catch {
    return { aggregate: false, identity: false, updatedAt: '' };
  }
}

export function setConsent(state: Omit<ConsentState, 'updatedAt'>): void {
  const full: ConsentState = { ...state, updatedAt: new Date().toISOString() };
  localStorage.setItem(CONSENT_KEY, JSON.stringify(full));
}

export function hasAggregateConsent(): boolean {
  return getConsent().aggregate;
}

export function hasIdentityConsent(): boolean {
  return getConsent().identity;
}

export function revokeConsent(): void {
  localStorage.removeItem(CONSENT_KEY);
}
