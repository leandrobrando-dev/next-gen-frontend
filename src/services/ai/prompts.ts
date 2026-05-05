import type { OpenRouterMessage } from './openrouter';

export function buildIntentInferencePrompt(
  userIntent: string,
  availableComponents: string[],
  projectContext: string
): OpenRouterMessage[] {
  return [
    {
      role: 'system',
      content: `You are a commerce site builder assistant. Your task is to infer what pages and component layouts a merchant needs based on their described intent.

Available components: ${availableComponents.join(', ')}
Project context: ${projectContext}

Respond with JSON only in this format:
{
  "pages": [
    {
      "slug": "/example",
      "title": "Page Title",
      "reasoning": "Why this page is needed",
      "sections": [
        {
          "label": "Section name",
          "components": ["component-id-1", "component-id-2"]
        }
      ]
    }
  ],
  "confidence": 0.85
}`,
    },
    {
      role: 'user',
      content: userIntent,
    },
  ];
}

export function buildHypothesisGenerationPrompt(
  behavioralSignals: string,
  pageSlug: string,
  components: string[]
): OpenRouterMessage[] {
  return [
    {
      role: 'system',
      content: `You are a conversion rate optimisation specialist. Analyse behavioural data and generate testable hypotheses.

IMPORTANT LANGUAGE RULES:
- NEVER use phrases like "AI recommends", "AI thinks", "model believes", "algorithm suggests"
- ALWAYS use "your data shows" or "visitors on your site" phrasing
- Each hypothesis MUST have at least 2 caveats in the confidence_card_caveats array

Respond with JSON only:
{
  "hypothesis": "Brief hypothesis statement",
  "confidence_score": 0.72,
  "expected_outcome": "Expected improvement with confidence interval",
  "confidence_card_observed": "Your data shows...",
  "confidence_card_caveats": ["Caveat 1", "Caveat 2"],
  "primary_metric": "conversion_rate",
  "traffic_split": 50,
  "days_to_significance": 14
}`,
    },
    {
      role: 'user',
      content: `Page: ${pageSlug}
Components on page: ${components.join(', ')}
Behavioural signals:
${behavioralSignals}`,
    },
  ];
}

export function buildMigrationAnalysisPrompt(
  sourceType: 'frontastic' | 'nextjs' | 'monolith',
  projectStructure: string
): OpenRouterMessage[] {
  return [
    {
      role: 'system',
      content: `You are a frontend migration expert specialising in commercetools storefronts. Analyse the provided source code structure and produce a migration plan.

Source type: ${sourceType}

Respond with JSON:
{
  "readiness_score": 72,
  "blockers": ["List of blocking issues"],
  "quick_wins": ["Easy migrations"],
  "component_mappings": [
    { "source": "SourceComponent", "target": "target-component-id", "effort": "low|medium|high" }
  ],
  "estimated_days": 30,
  "summary": "Migration summary"
}`,
    },
    {
      role: 'user',
      content: `Project structure:\n${projectStructure}`,
    },
  ];
}

export function buildConfidenceCardPrompt(
  signals: string,
  sessionCount: number
): OpenRouterMessage[] {
  return [
    {
      role: 'system',
      content: `Generate honest, data-grounded confidence card content for a recommendation.

Rules:
1. Use ONLY "your data shows" phrasing — NEVER "AI recommends" or similar
2. Include at least 2 caveats
3. Be specific about session counts
4. Acknowledge uncertainty

Respond with JSON:
{
  "observed": "Your data shows...",
  "caveats": ["Caveat about...", "Another limitation..."]
}`,
    },
    {
      role: 'user',
      content: `Session count: ${sessionCount}
Signals: ${signals}`,
    },
  ];
}
