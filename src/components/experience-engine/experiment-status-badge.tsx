import { useState, useEffect } from 'react';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import FlatButton from '@commercetools-uikit/flat-button';
import type { Experiment } from '../../lib/schemas/experiments';

type Props = {
  experiment: Experiment;
  onPause?: () => void;
  onRollback?: () => void;
};

type MetricsSnapshot = {
  variantAConvRate: number;
  variantBConvRate: number;
  variantATrafficPct: number;
  variantBTrafficPct: number;
  etaDays: number | 'insufficient_data';
  lastRefreshed: Date;
};

export default function ExperimentStatusBadge({ experiment, onPause, onRollback }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [metrics, setMetrics] = useState<MetricsSnapshot | null>(null);

  useEffect(() => {
    let active = true;
    const fetchMetrics = async () => {
      try {
        const res = await fetch(`/api/experiments/${experiment.id}/metrics`);
        if (res.ok && active) {
          const data = (await res.json()) as MetricsSnapshot;
          setMetrics(data);
        }
      } catch {
        // silently ignore
      }
    };
    void fetchMetrics();
    const interval = setInterval(() => void fetchMetrics(), 60000);
    return () => { active = false; clearInterval(interval); };
  }, [experiment.id]);

  const metricDelta = metrics
    ? metrics.variantBConvRate - metrics.variantAConvRate
    : null;
  const deltaColor = metricDelta === null ? '#666' : metricDelta >= 0 ? '#28a745' : '#dc3545';

  return (
    <div style={{ display: 'inline-block', position: 'relative' }}>
      <button
        onClick={() => setExpanded((p) => !p)}
        style={{
          padding: '4px 10px',
          borderRadius: 12,
          backgroundColor: '#0059a8',
          color: '#fff',
          border: 'none',
          cursor: 'pointer',
          fontSize: 11,
          display: 'flex',
          gap: 6,
          alignItems: 'center',
        }}
        aria-expanded={expanded}
      >
        <span>⚡ {experiment.id.slice(0, 8)}</span>
        {metricDelta !== null && (
          <span style={{ color: deltaColor === '#28a745' ? '#90ee90' : '#ffcccb' }}>
            {metricDelta >= 0 ? '+' : ''}{(metricDelta * 100).toFixed(1)}%
          </span>
        )}
      </button>

      {expanded && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: 0,
            width: 300,
            backgroundColor: '#fff',
            border: '1px solid #e0e0e0',
            borderRadius: 8,
            boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
            padding: 16,
            zIndex: 600,
          }}
        >
          <Spacings.Stack scale="m">
            <Text.Body isBold>Experiment Status</Text.Body>

            {metrics ? (
              <Spacings.Stack scale="s">
                <div>
                  <Text.Detail>Traffic split</Text.Detail>
                  <div
                    style={{
                      height: 8,
                      borderRadius: 4,
                      overflow: 'hidden',
                      backgroundColor: '#e0e0e0',
                      marginTop: 4,
                    }}
                  >
                    <div
                      style={{
                        width: `${metrics.variantATrafficPct}%`,
                        height: '100%',
                        backgroundColor: '#0059a8',
                      }}
                    />
                  </div>
                  <Spacings.Inline justifyContent="space-between">
                    <Text.Detail>A: {metrics.variantATrafficPct}%</Text.Detail>
                    <Text.Detail>B: {metrics.variantBTrafficPct}%</Text.Detail>
                  </Spacings.Inline>
                </div>
                <Spacings.Inline justifyContent="space-between">
                  <Text.Detail>Conv. Rate A</Text.Detail>
                  <Text.Detail>{(metrics.variantAConvRate * 100).toFixed(2)}%</Text.Detail>
                </Spacings.Inline>
                <Spacings.Inline justifyContent="space-between">
                  <Text.Detail>Conv. Rate B</Text.Detail>
                  <span style={{ fontSize: 12, color: deltaColor, fontWeight: 600 }}>
                    {(metrics.variantBConvRate * 100).toFixed(2)}%
                  </span>
                </Spacings.Inline>
                <Spacings.Inline justifyContent="space-between">
                  <Text.Detail>ETA to significance</Text.Detail>
                  <Text.Detail>
                    {metrics.etaDays === 'insufficient_data'
                      ? 'Insufficient data'
                      : `~${metrics.etaDays} day(s)`}
                  </Text.Detail>
                </Spacings.Inline>
              </Spacings.Stack>
            ) : (
              <Text.Body>Loading metrics…</Text.Body>
            )}

            <Spacings.Inline scale="s">
              {onPause && (
                <FlatButton label="⏸ Pause" onClick={() => { onPause(); setExpanded(false); }} />
              )}
              {onRollback && (
                <FlatButton label="⏪ Roll Back" onClick={() => { onRollback(); setExpanded(false); }} tone="critical" />
              )}
            </Spacings.Inline>
          </Spacings.Stack>
        </div>
      )}
    </div>
  );
}
