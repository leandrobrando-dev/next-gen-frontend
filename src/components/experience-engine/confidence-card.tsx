import { useState } from 'react';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import type { Hypothesis } from '../../lib/schemas/experiments';

type Props = {
  hypothesis: Hypothesis;
  onExpand?: () => void;
};

function ArcGauge({ value, size = 64 }: { value: number; size?: number }) {
  const pct = Math.round(value * 100);
  const radius = (size - 8) / 2;
  const circ = 2 * Math.PI * radius;
  const filled = (pct / 100) * circ;
  const color = pct >= 70 ? '#28a745' : pct >= 40 ? '#ffc107' : '#dc3545';

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e0e0e0" strokeWidth={6} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={6}
          strokeDasharray={`${filled} ${circ}`}
          strokeLinecap="round"
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 11,
          fontWeight: 700,
          color,
        }}
      >
        {pct}%
      </div>
    </div>
  );
}

export default function ConfidenceCard({ hypothesis }: Props) {
  const [expanded, setExpanded] = useState(false);
  const ageDays = Math.floor(
    (Date.now() - new Date(hypothesis.createdAt).getTime()) / (1000 * 60 * 60 * 24)
  );
  const decayed = hypothesis.currentConfidenceScore < hypothesis.confidenceScore * 0.5;

  return (
    <div
      style={{
        border: `1px solid ${decayed ? '#ffc107' : '#e0e0e0'}`,
        borderRadius: 8,
        padding: 16,
        backgroundColor: '#fff',
        opacity: decayed ? 0.75 : 1,
      }}
    >
      <button
        onClick={() => setExpanded((p) => !p)}
        style={{
          width: '100%',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: 0,
          textAlign: 'left',
        }}
        aria-expanded={expanded}
      >
        <Spacings.Inline justifyContent="space-between" alignItems="flex-start">
          <Spacings.Stack scale="xs">
            <Text.Body isBold>{hypothesis.hypothesis}</Text.Body>
            {decayed && (
              <Text.Detail tone="secondary">
                📉 Based on data from {ageDays} days ago — confidence decayed
              </Text.Detail>
            )}
          </Spacings.Stack>
          <ArcGauge value={hypothesis.currentConfidenceScore} />
        </Spacings.Inline>
      </button>

      {expanded && (
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <Text.Detail isBold>What I observed</Text.Detail>
            <Text.Body>{hypothesis.confidenceCardObserved}</Text.Body>
          </div>

          <div>
            <Text.Detail isBold>What I predict</Text.Detail>
            <Text.Body>{hypothesis.expectedOutcome}</Text.Body>
            {hypothesis.h2Metrics && (
              <div
                style={{
                  marginTop: 8,
                  padding: 8,
                  backgroundColor: '#f0f6ff',
                  borderRadius: 4,
                  fontSize: 12,
                }}
              >
                <strong>90-day outcome:</strong>{' '}
                {JSON.stringify(hypothesis.h2Metrics, null, 2)}
              </div>
            )}
          </div>

          <div>
            <Text.Detail isBold>How I&apos;d test it</Text.Detail>
            <Text.Body>
              {hypothesis.trafficSplit}% / {100 - hypothesis.trafficSplit}% split •{' '}
              ~{hypothesis.daysToSignificance} days to significance •{' '}
              Primary metric: {hypothesis.primaryMetric}
            </Text.Body>
          </div>

          <div>
            <Text.Detail isBold>What I can&apos;t be sure of</Text.Detail>
            <Spacings.Stack scale="xs">
              {hypothesis.confidenceCardCaveats.map((c, i) => (
                <Text.Detail key={i} tone="secondary">⚠ {c}</Text.Detail>
              ))}
              {ageDays > 45 && (
                <Text.Detail tone="secondary">
                  ⚠ This recommendation is based on data from {ageDays} days ago — confidence
                  has decayed to {Math.round(hypothesis.currentConfidenceScore * 100)}%
                </Text.Detail>
              )}
            </Spacings.Stack>
          </div>
        </div>
      )}
    </div>
  );
}
