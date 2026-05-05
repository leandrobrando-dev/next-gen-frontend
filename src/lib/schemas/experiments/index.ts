import { z } from 'zod';

export const HypothesisStatus = z.enum(['draft', 'running', 'paused', 'complete', 'retired', 'rolled_back']);
export const ExperimentMetric = z.enum(['conversion_rate', 'revenue_per_session', 'add_to_cart_rate', 'clv_delta', 'ctr']);
export const FailureTaxonomy = z.enum(['metric_degradation', 'context_mismatch', 'operator_override', 'data_immaturity']);

export const HypothesisSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  targetId: z.string(),
  status: HypothesisStatus,
  hypothesis: z.string(),
  confidenceScore: z.number().min(0).max(1),
  currentConfidenceScore: z.number().min(0).max(1),
  expectedOutcome: z.string(),
  confidenceCardObserved: z.string(),
  confidenceCardCaveats: z.array(z.string()).min(2),
  primaryMetric: ExperimentMetric,
  trafficSplit: z.number().min(1).max(99).default(50),
  daysToSignificance: z.number().default(14),
  skippedAt: z.string().nullable().default(null),
  createdAt: z.string(),
  lastValidatedAt: z.string().optional(),
  h1SignificanceReachedAt: z.string().nullable().default(null),
  h2SignificanceReachedAt: z.string().nullable().default(null),
  h2Metrics: z.record(z.string(), z.unknown()).optional(),
  failureTaxonomy: FailureTaxonomy.nullable().default(null),
});

export const ExperimentSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  hypothesisId: z.string(),
  campaignId: z.string().nullable().default(null),
  status: HypothesisStatus,
  variantA: z.record(z.string(), z.unknown()),
  variantB: z.record(z.string(), z.unknown()),
  trafficSplit: z.number(),
  h1Metrics: z.record(z.string(), z.unknown()).optional(),
  h2Metrics: z.record(z.string(), z.unknown()).optional(),
  h2WindowClosesAt: z.string().nullable().default(null),
  degradationThresholdPct: z.number().default(10),
  rollbackReason: z.string().nullable().default(null),
  startedAt: z.string().nullable().default(null),
  completedAt: z.string().nullable().default(null),
});

export const CampaignSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  name: z.string().min(1).max(80),
  goalMetric: ExperimentMetric,
  startDate: z.string(),
  endDate: z.string(),
  successThresholdPct: z.number().min(1).max(100),
  status: z.enum(['active', 'completed', 'archived']).default('active'),
  createdAt: z.string(),
});

export const RolloutSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  recommendationId: z.string(),
  canvasChange: z.record(z.string(), z.unknown()),
  currentGatePct: z.number().default(5),
  gateHistory: z.array(z.object({
    pct: z.number(),
    advancedAt: z.string(),
    metrics: z.record(z.string(), z.unknown()).optional(),
  })).default([]),
  status: z.enum(['running', 'complete', 'rolled_back', 'paused']).default('running'),
  degradationThresholdPct: z.number().default(10),
  rollbackReason: z.string().nullable().default(null),
  createdAt: z.string(),
});

export type Hypothesis = z.infer<typeof HypothesisSchema>;
export type Experiment = z.infer<typeof ExperimentSchema>;
export type Campaign = z.infer<typeof CampaignSchema>;
export type Rollout = z.infer<typeof RolloutSchema>;
