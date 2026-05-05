export type ConsentTier = 'none' | 'aggregate' | 'identity';

export type EventType =
  | 'page_view'
  | 'component_view'
  | 'component_click'
  | 'component_hover'
  | 'scroll_depth'
  | 'add_to_cart'
  | 'purchase'
  | 'experiment_conversion'
  | 'session_start'
  | 'session_end';

export interface BehavioralEvent {
  tenantId: string;
  sessionId: string;
  userHash?: string;
  componentId?: string;
  pageSlug: string;
  eventType: EventType;
  payload?: Record<string, unknown>;
  occurredAt?: Date;
  consentTier?: ConsentTier;
}

export interface ConsentState {
  aggregate: boolean;
  identity: boolean;
  updatedAt: string;
}

export interface HeatmapPoint {
  x: number;
  y: number;
  componentId: string;
  count: number;
}
