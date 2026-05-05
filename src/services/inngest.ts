import { Inngest } from 'inngest';

export const inngest = new Inngest({ id: 'next-gen-frontend' });

export type GdprErasureEvent = {
  name: 'gdpr/erase.user';
  data: { tenantId: string; userHash: string; requestedBy: string };
};

export type ExperimentH2StartEvent = {
  name: 'experiment/h2.start';
  data: { experimentId: string; tenantId: string };
};

export type HypothesisGenerateEvent = {
  name: 'hypothesis/auto.generate';
  data: { tenantId: string; pageSlug: string; qualifiedSessions: number };
};

export type InngestEvents =
  | GdprErasureEvent
  | ExperimentH2StartEvent
  | HypothesisGenerateEvent;
