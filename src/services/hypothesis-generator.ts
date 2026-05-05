import { inngest } from './inngest';
import { chat, buildHypothesisGenerationPrompt } from './ai';
import { queryClickHouse } from './clickhouse';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

const HypothesisResponseSchema = z.object({
  hypothesis: z.string(),
  confidence_score: z.number().min(0).max(1),
  expected_outcome: z.string(),
  confidence_card_observed: z.string().refine(
    (s) => !/(AI recommends|AI thinks|model believes|algorithm suggests)/i.test(s),
    { message: "Use 'your data shows' language only" }
  ),
  confidence_card_caveats: z.array(z.string()).min(2),
  primary_metric: z.string(),
  traffic_split: z.number().default(50),
  days_to_significance: z.number().default(14),
});

export const generateHypothesis = inngest.createFunction(
  { id: 'hypothesis-auto-generate', retries: 2 },
  { event: 'hypothesis/auto.generate' },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async ({ event, step }: { event: any; step: any }) => {
    const { tenantId, pageSlug } = event.data as {
      tenantId: string;
      pageSlug: string;
      qualifiedSessions: number;
    };

    const signals = await step.run('fetch-behavioral-signals', async () => {
      const rows = await queryClickHouse<{ event_type: string; events: number }>(
        `SELECT event_type, sum(events) AS events
         FROM component_engagement_mv
         WHERE tenant_id = '${tenantId}'
           AND date >= today() - 30
         GROUP BY event_type
         ORDER BY events DESC
         LIMIT 10`
      );
      return rows.map((r) => `${r.event_type}: ${r.events}`).join('\n');
    });

    const components = await step.run('fetch-page-components', async () => {
      const result = await prisma.page.findFirst({
        where: { tenantId, slug: pageSlug },
        select: { canvas: true },
      });
      if (!result) return [];
      const canvas = result.canvas as { sections?: Array<{ components?: Array<{ componentId: string }> }> };
      return canvas.sections?.flatMap((s) => s.components?.map((c) => c.componentId) ?? []) ?? [];
    });

    const raw = await step.run('generate-via-openrouter', async () => {
      const messages = buildHypothesisGenerationPrompt(
        signals || 'No behavioral signals yet',
        pageSlug,
        components
      );
      return chat(messages, { temperature: 0.4, maxTokens: 800 });
    });

    const parsed = await step.run('parse-and-validate', async () => {
      const json = JSON.parse(raw) as unknown;
      return HypothesisResponseSchema.parse(json);
    });

    await step.run('persist-hypothesis', async () => {
      await prisma.$executeRaw`
        INSERT INTO hypotheses (
          id, tenant_id, target_id, status, hypothesis, confidence_score,
          current_confidence_score, expected_outcome, confidence_card_observed,
          confidence_card_caveats, primary_metric, traffic_split, days_to_significance,
          created_at, last_validated_at
        ) VALUES (
          gen_random_uuid(), ${tenantId}::uuid, ${pageSlug}, 'draft',
          ${parsed.hypothesis}, ${parsed.confidence_score}, ${parsed.confidence_score},
          ${parsed.expected_outcome}, ${parsed.confidence_card_observed},
          ${JSON.stringify(parsed.confidence_card_caveats)}::jsonb,
          ${parsed.primary_metric}, ${parsed.traffic_split}, ${parsed.days_to_significance},
          now(), now()
        )
      `;
    });

    return { tenantId, pageSlug, confidence: parsed.confidence_score };
  }
);
