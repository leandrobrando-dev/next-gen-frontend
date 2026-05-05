import { z } from 'zod';

export const SsoConfigSchema = z.object({
  provider: z.enum(['saml', 'oidc', '']),
  metadataUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  clientId: z.string().optional(),
  issuer: z.string().optional(),
  configured: z.boolean().default(false),
  lastTestedAt: z.string().optional(),
  testStatus: z.enum(['success', 'failure', 'untested']).default('untested'),
});

export const ScimConfigSchema = z.object({
  enabled: z.boolean().default(false),
  token: z.string().optional(),
  endpoint: z.string().optional(),
  lastSyncAt: z.string().optional(),
  userCount: z.number().default(0),
});

export const DataResidencyConfigSchema = z.object({
  region: z.enum(['eu-central-1', 'us-east-1', 'ap-southeast-1']),
  lockedAt: z.string().optional(),
});

export const DpaConfigSchema = z.object({
  accepted: z.boolean().default(false),
  acceptedAt: z.string().optional(),
  acceptedBy: z.string().optional(),
  version: z.string().default('1.0'),
});

export const EnterpriseConfigSchema = z.object({
  sso: SsoConfigSchema,
  scim: ScimConfigSchema,
  dataResidency: DataResidencyConfigSchema,
  dpa: DpaConfigSchema,
  multiBrandEnabled: z.boolean().default(false),
  onboardingCompleted: z.boolean().default(false),
});

export type SsoConfig = z.infer<typeof SsoConfigSchema>;
export type ScimConfig = z.infer<typeof ScimConfigSchema>;
export type EnterpriseConfig = z.infer<typeof EnterpriseConfigSchema>;
