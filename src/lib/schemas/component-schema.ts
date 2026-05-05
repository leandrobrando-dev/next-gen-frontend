import { z } from 'zod';

export const ComponentPropertySchema = z.object({
  name: z.string().min(1).max(64),
  type: z.enum(['string', 'number', 'boolean', 'richtext', 'reference', 'asset', 'localizedString']),
  required: z.boolean().default(false),
  locked: z.boolean().default(false),
  defaultValue: z.unknown().optional(),
  hint: z.string().max(200).optional(),
});

export const ClvVariantSchema = z.object({
  variantId: z.string().min(1),
  label: z.string().min(1),
  description: z.string().optional(),
  overrides: z.record(z.string(), z.unknown()).default({}),
});

export const ComponentSchemaPayload = z.object({
  componentId: z.string().min(1).max(64).regex(/^[a-z][a-z0-9-]*$/, 'componentId must be lowercase alphanumeric with hyphens'),
  name: z.string().min(1).max(100),
  zone: z.enum(['GREEN', 'RED']),
  properties: z.array(ComponentPropertySchema).default([]),
  clvVariants: z.array(ClvVariantSchema).default([]),
});

export type ComponentProperty = z.infer<typeof ComponentPropertySchema>;
export type ClvVariant = z.infer<typeof ClvVariantSchema>;
export type ComponentSchemaPayloadType = z.infer<typeof ComponentSchemaPayload>;

export type ComponentSchemaRecord = ComponentSchemaPayloadType & {
  id: string;
  version: number;
  publishedAt: string | null;
  createdAt: string;
  tenantId: string;
};

export const PROPERTY_TYPE_LABELS: Record<ComponentProperty['type'], string> = {
  string: 'Text',
  number: 'Number',
  boolean: 'Boolean',
  richtext: 'Rich Text',
  reference: 'CT Reference',
  asset: 'Asset',
  localizedString: 'Localized Text',
};
