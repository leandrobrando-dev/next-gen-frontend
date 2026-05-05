import { useState } from 'react';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import FlatButton from '@commercetools-uikit/flat-button';
import IntelligenceScore from './intelligence-score';
import RecommendationPanel from './recommendation-panel';
import type { Hypothesis } from '../../lib/schemas/experiments';

type View = 'dashboard' | 'recommendations';

const MOCK_HYPOTHESES: Hypothesis[] = [
  {
    id: 'hyp-001',
    tenantId: 'demo',
    targetId: '/home',
    status: 'draft',
    hypothesis: 'Moving the CTA button above the fold increases add-to-cart rate',
    confidenceScore: 0.78,
    currentConfidenceScore: 0.78,
    expectedOutcome: '+12% add-to-cart rate (95% CI: +8% to +16%)',
    confidenceCardObserved:
      'Your data shows 67% of sessions scroll past the CTA without clicking. Visitors who reach the CTA in the first viewport convert at 3.2× the rate of those who scroll.',
    confidenceCardCaveats: [
      'Seasonal effects may influence conversion rates during the test window',
      'Mobile users account for 71% of traffic; desktop behaviour may differ significantly',
    ],
    primaryMetric: 'add_to_cart_rate',
    trafficSplit: 50,
    daysToSignificance: 14,
    skippedAt: null,
    createdAt: new Date().toISOString(),
    h1SignificanceReachedAt: null,
    h2SignificanceReachedAt: null,
    failureTaxonomy: null,
  },
];

const ExperienceEngine = () => {
  const [view, setView] = useState<View>('dashboard');
  const [panelOpen, setPanelOpen] = useState(false);

  const qualifiedSessions = 1247;
  const threshold = 2000;

  return (
    <Spacings.Stack scale="l">
      <Spacings.Stack scale="xs">
        <Text.Headline as="h2">AI Experience Engine</Text.Headline>
        <Text.Body tone="secondary">
          Data-driven optimisation powered by behavioural signals and Horizon 1/2 experiments.
        </Text.Body>
      </Spacings.Stack>

      <Spacings.Inline scale="m">
        {(['dashboard', 'recommendations'] as const).map((v) => (
          <FlatButton
            key={v}
            label={v === 'dashboard' ? 'Intelligence Dashboard' : 'Recommendations'}
            onClick={() => setView(v)}
            isDisabled={view === v}
            tone={view === v ? 'primary' : undefined}
          />
        ))}
      </Spacings.Inline>

      {view === 'dashboard' && (
        <Spacings.Stack scale="l">
          <IntelligenceScore
            qualifiedSessions={qualifiedSessions}
            threshold={threshold}
            experimentsUsed={3}
            experimentsLimit={10}
          />

          <Spacings.Stack scale="s">
            <Text.Subheadline as="h4">Active Experiments</Text.Subheadline>
            <Text.Body tone="secondary">
              No active experiments. Apply a recommendation to start your first A/B test.
            </Text.Body>
          </Spacings.Stack>
        </Spacings.Stack>
      )}

      {view === 'recommendations' && (
        <Spacings.Stack scale="m">
          <FlatButton
            label={panelOpen ? 'Close panel' : 'Open Recommendation Panel'}
            onClick={() => setPanelOpen((p) => !p)}
            tone="primary"
          />
          {panelOpen && (
            <RecommendationPanel
              pageTitle="Home"
              qualifiedSessions={qualifiedSessions}
              recommendations={MOCK_HYPOTHESES}
              onApply={(h) => alert(`Applying: ${h.hypothesis}`)}
              onGeneratePR={(h) => alert(`Generating PR for: ${h.hypothesis}`)}
              onSkip={(h) => alert(`Skipping: ${h.hypothesis}`)}
            />
          )}
        </Spacings.Stack>
      )}
    </Spacings.Stack>
  );
};
ExperienceEngine.displayName = 'ExperienceEngine';

export default ExperienceEngine;
