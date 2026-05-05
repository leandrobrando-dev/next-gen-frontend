import { useState, useRef, useCallback } from 'react';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import FlatButton from '@commercetools-uikit/flat-button';
import AIReasoningCard from './ai-reasoning-card';

export type DrawerMode = 'create' | 'optimize';

type IntentResult = {
  pages: Array<{
    slug: string;
    title: string;
    reasoning: string;
    sections: Array<{ label: string; components: string[] }>;
  }>;
  confidence: number;
};

type Props = {
  isOpen: boolean;
  mode: DrawerMode;
  pageTitle?: string;
  onClose: () => void;
  onApplyPages?: (result: IntentResult) => void;
};

export default function CommerceIntelligenceDrawer({
  isOpen,
  mode,
  pageTitle,
  onClose,
  onApplyPages,
}: Props) {
  const [intent, setIntent] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState('');
  const [result, setResult] = useState<IntentResult | null>(null);
  const [error, setError] = useState('');

  const abortRef = useRef<AbortController | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!intent.trim()) return;
    setStreaming(true);
    setStreamedText('');
    setResult(null);
    setError('');

    abortRef.current = new AbortController();

    try {
      const response = await fetch('/api/ai/intent-inference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intent }),
        signal: abortRef.current.signal,
      });

      if (!response.ok) throw new Error(`API error: ${response.status}`);
      if (!response.body) throw new Error('No response body');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        accumulated += chunk;
        setStreamedText(accumulated);
      }

      const parsed = JSON.parse(accumulated) as IntentResult;
      setResult(parsed);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError('Failed to generate suggestions. Please try again.');
      }
    } finally {
      setStreaming(false);
    }
  }, [intent]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-label="Commerce Intelligence Drawer"
      style={{
        position: 'fixed',
        right: 0,
        top: 0,
        bottom: 0,
        width: 400,
        backgroundColor: '#fff',
        borderLeft: '1px solid #e0e0e0',
        boxShadow: '-4px 0 12px rgba(0,0,0,0.1)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 500,
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid #e0e0e0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Spacings.Inline scale="s" alignItems="center">
          <Text.Body isBold>Commerce Intelligence</Text.Body>
          <span
            style={{
              padding: '2px 8px',
              borderRadius: 12,
              fontSize: 11,
              fontWeight: 600,
              backgroundColor: mode === 'optimize' ? '#d4edda' : '#cce5ff',
              color: mode === 'optimize' ? '#155724' : '#004085',
            }}
          >
            {mode === 'optimize' ? 'Optimize' : 'Create'}
          </span>
        </Spacings.Inline>
        <FlatButton label="✕" onClick={onClose} />
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
        <Spacings.Stack scale="l">
          {mode === 'create' && (
            <Spacings.Stack scale="m">
              <Text.Body>
                Describe what you want to build and Commerce Intelligence will suggest a page
                structure using your governed component library.
              </Text.Body>
              <textarea
                value={intent}
                onChange={(e) => setIntent(e.target.value)}
                placeholder="e.g. I want a homepage with a hero banner, featured products, and a promotional strip for summer sale..."
                rows={4}
                style={{
                  width: '100%',
                  padding: 8,
                  border: '1px solid #ccc',
                  borderRadius: 4,
                  fontSize: 14,
                  resize: 'vertical',
                }}
              />
              <Spacings.Inline scale="s">
                <FlatButton
                  label={streaming ? 'Generating…' : 'Generate suggestions'}
                  onClick={handleGenerate}
                  isDisabled={!intent.trim() || streaming}
                  tone="primary"
                />
                {streaming && (
                  <FlatButton
                    label="Stop"
                    onClick={() => abortRef.current?.abort()}
                    tone="critical"
                  />
                )}
              </Spacings.Inline>

              {error && <Text.Body tone="negative">{error}</Text.Body>}

              {streaming && !result && (
                <div
                  style={{
                    whiteSpace: 'pre-wrap',
                    fontSize: 12,
                    fontFamily: 'monospace',
                    backgroundColor: '#f5f5f5',
                    padding: 8,
                    borderRadius: 4,
                    maxHeight: 200,
                    overflowY: 'auto',
                  }}
                >
                  {streamedText || 'Generating…'}
                </div>
              )}

              {result && (
                <Spacings.Stack scale="m">
                  <Text.Subheadline as="h4">Suggested pages</Text.Subheadline>
                  {result.pages.map((page) => (
                    <AIReasoningCard
                      key={page.slug}
                      title={`${page.title} (${page.slug})`}
                      reasoning={page.reasoning}
                      confidence={result.confidence}
                      onAccept={() => onApplyPages?.(result)}
                      onReject={() => setResult(null)}
                    />
                  ))}
                </Spacings.Stack>
              )}
            </Spacings.Stack>
          )}

          {mode === 'optimize' && (
            <Spacings.Stack scale="m">
              <Text.Body>
                Optimise mode active for <strong>{pageTitle ?? 'this page'}</strong>.
                Recommendations load when sufficient behavioural data is available.
              </Text.Body>
              <Text.Detail tone="secondary">
                Requires ≥ 2,000 qualified sessions in the last 30 days.
              </Text.Detail>
            </Spacings.Stack>
          )}
        </Spacings.Stack>
      </div>
    </div>
  );
}
