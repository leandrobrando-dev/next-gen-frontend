import { useState } from 'react';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import FlatButton from '@commercetools-uikit/flat-button';
import SelectField from '@commercetools-uikit/select-field';
import AIReasoningCard from './ai-reasoning-card';

type SourceType = 'frontastic' | 'nextjs' | 'monolith';
type MigrationStep = 'source' | 'input' | 'analysis' | 'review';

type MigrationResult = {
  readiness_score: number;
  blockers: string[];
  quick_wins: string[];
  component_mappings: Array<{
    source: string;
    target: string;
    effort: 'low' | 'medium' | 'high';
  }>;
  estimated_days: number;
  summary: string;
};

const SOURCE_OPTIONS: Array<{ value: SourceType; label: string }> = [
  { value: 'frontastic', label: 'Frontastic (Catwalk)' },
  { value: 'nextjs', label: 'Custom Next.js storefront' },
  { value: 'monolith', label: 'Legacy monolith (Magento / SFCC / SAP)' },
];

const EFFORT_COLORS: Record<string, string> = {
  low: '#28a745',
  medium: '#ffc107',
  high: '#dc3545',
};

export default function MigrationWizard() {
  const [step, setStep] = useState<MigrationStep>('source');
  const [sourceType, setSourceType] = useState<SourceType>('frontastic');
  const [projectStructure, setProjectStructure] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MigrationResult | null>(null);
  const [error, setError] = useState('');

  const handleAnalyse = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/ai/migration-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceType, projectStructure }),
      });
      if (!response.ok) throw new Error(`API error: ${response.status}`);
      const data = (await response.json()) as MigrationResult;
      setResult(data);
      setStep('analysis');
    } catch {
      setError('Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Spacings.Stack scale="l">
      <Text.Headline as="h2">Migration Analyser</Text.Headline>

      {step === 'source' && (
        <Spacings.Stack scale="m">
          <Text.Body>
            Import your existing storefront to analyse compatibility and generate a migration plan.
          </Text.Body>
          <SelectField
            title="Source platform"
            value={sourceType}
            options={SOURCE_OPTIONS}
            onChange={(e) => setSourceType(e.target.value as SourceType)}
            horizontalConstraint={8}
          />
          <FlatButton
            label="Next: describe project structure"
            onClick={() => setStep('input')}
            tone="primary"
          />
        </Spacings.Stack>
      )}

      {step === 'input' && (
        <Spacings.Stack scale="m">
          <Text.Subheadline as="h4">Describe your project structure</Text.Subheadline>
          <Text.Body tone="secondary">
            Paste your directory tree, component list, or key file paths. The analyser uses this
            to generate component mappings and readiness scores.
          </Text.Body>
          <textarea
            value={projectStructure}
            onChange={(e) => setProjectStructure(e.target.value)}
            rows={10}
            placeholder={
              sourceType === 'frontastic'
                ? 'Paste frontastic.json or component folder structure...'
                : 'Paste directory tree or describe your setup...'
            }
            style={{
              width: '100%',
              padding: 8,
              border: '1px solid #ccc',
              borderRadius: 4,
              fontFamily: 'monospace',
              fontSize: 12,
              resize: 'vertical',
            }}
          />
          {error && <Text.Body tone="negative">{error}</Text.Body>}
          <Spacings.Inline scale="m">
            <FlatButton label="← Back" onClick={() => setStep('source')} />
            <FlatButton
              label={loading ? 'Analysing…' : 'Analyse migration'}
              onClick={handleAnalyse}
              isDisabled={!projectStructure.trim() || loading}
              tone="primary"
            />
          </Spacings.Inline>
        </Spacings.Stack>
      )}

      {step === 'analysis' && result && (
        <Spacings.Stack scale="l">
          <AIReasoningCard
            title={`Migration Readiness: ${result.readiness_score}/100`}
            reasoning={result.summary}
            confidence={result.readiness_score / 100}
            expectedOutcome={`Estimated ${result.estimated_days} days to complete migration`}
            caveats={result.blockers}
          />

          {result.quick_wins.length > 0 && (
            <Spacings.Stack scale="s">
              <Text.Subheadline as="h4">Quick wins</Text.Subheadline>
              {result.quick_wins.map((win, i) => (
                <Text.Body key={i}>✓ {win}</Text.Body>
              ))}
            </Spacings.Stack>
          )}

          {result.component_mappings.length > 0 && (
            <Spacings.Stack scale="s">
              <Text.Subheadline as="h4">Component mappings</Text.Subheadline>
              {result.component_mappings.map((m, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    gap: 12,
                    alignItems: 'center',
                    padding: '6px 0',
                    borderBottom: '1px solid #f0f0f0',
                  }}
                >
                  <span style={{ flex: 1, fontSize: 13 }}>{m.source}</span>
                  <Text.Detail tone="secondary">→</Text.Detail>
                  <span style={{ flex: 1, fontSize: 13 }}>{m.target || '— (needs new component)'}</span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      color: EFFORT_COLORS[m.effort],
                      padding: '2px 6px',
                      borderRadius: 4,
                      border: `1px solid ${EFFORT_COLORS[m.effort]}`,
                    }}
                  >
                    {m.effort.toUpperCase()}
                  </span>
                </div>
              ))}
            </Spacings.Stack>
          )}

          <FlatButton
            label="Start new analysis"
            onClick={() => { setResult(null); setStep('source'); setProjectStructure(''); }}
          />
        </Spacings.Stack>
      )}
    </Spacings.Stack>
  );
}
