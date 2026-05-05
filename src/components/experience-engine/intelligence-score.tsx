import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import FlatButton from '@commercetools-uikit/flat-button';

type Props = {
  qualifiedSessions: number;
  threshold: number;
  experimentsUsed: number;
  experimentsLimit: number;
  onImportData?: () => void;
};

const GATES = [250, 500, 1000, 2000];

function SessionProgress({ current, threshold }: { current: number; threshold: number }) {
  const segments = 10;
  const filled = Math.round((Math.min(current, threshold) / threshold) * segments);
  const pct = Math.round((current / threshold) * 100);
  const color = pct >= 100 ? '#28a745' : pct >= 50 ? '#0059a8' : '#ffc107';

  return (
    <Spacings.Stack scale="xs">
      <Spacings.Inline justifyContent="space-between">
        <Text.Detail>Qualified sessions (30d)</Text.Detail>
        <Text.Detail>
          {current.toLocaleString()} / {threshold.toLocaleString()}
        </Text.Detail>
      </Spacings.Inline>
      <div style={{ display: 'flex', gap: 2 }}>
        {Array.from({ length: segments }).map((_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 10,
              borderRadius: 2,
              backgroundColor: i < filled ? color : '#e0e0e0',
              transition: 'background-color 0.2s',
            }}
          />
        ))}
      </div>
      {current < threshold && (
        <Text.Detail tone="secondary">
          {(threshold - current).toLocaleString()} more sessions until AI hypotheses unlock
        </Text.Detail>
      )}
    </Spacings.Stack>
  );
}

function ExperimentCounter({ used, limit }: { used: number; limit: number }) {
  const amber = used >= limit - 2;
  return (
    <Spacings.Stack scale="xs">
      <Text.Detail>Free experiments</Text.Detail>
      <div style={{ display: 'flex', gap: 2 }}>
        {Array.from({ length: limit }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 16,
              height: 16,
              borderRadius: 3,
              backgroundColor:
                i < used
                  ? '#0059a8'
                  : amber && i >= limit - 2
                  ? '#ffc107'
                  : '#e0e0e0',
              border: '1px solid rgba(0,0,0,0.1)',
            }}
          />
        ))}
      </div>
      {amber && (
        <Text.Detail tone="secondary">
          Running low — {limit - used} free experiment(s) remaining
        </Text.Detail>
      )}
    </Spacings.Stack>
  );
}

export default function IntelligenceScore({
  qualifiedSessions,
  threshold,
  experimentsUsed,
  experimentsLimit,
  onImportData,
}: Props) {
  const ready = qualifiedSessions >= threshold;

  return (
    <div
      style={{
        border: '1px solid #e0e0e0',
        borderRadius: 8,
        padding: 20,
        backgroundColor: '#fff',
      }}
    >
      <Spacings.Stack scale="l">
        <Spacings.Inline justifyContent="space-between" alignItems="center">
          <Text.Subheadline as="h4">Tenant Intelligence Score</Text.Subheadline>
          <span
            style={{
              padding: '4px 12px',
              borderRadius: 12,
              backgroundColor: ready ? '#d4edda' : '#fff3cd',
              color: ready ? '#155724' : '#856404',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {ready ? '🧠 AI Ready' : '📊 Building Data'}
          </span>
        </Spacings.Inline>

        <SessionProgress current={qualifiedSessions} threshold={threshold} />
        <ExperimentCounter used={experimentsUsed} limit={experimentsLimit} />

        {/* Data ramp gates */}
        <Spacings.Stack scale="xs">
          <Text.Detail>Data ramp milestones</Text.Detail>
          <div style={{ display: 'flex', gap: 8 }}>
            {GATES.map((gate) => (
              <div
                key={gate}
                style={{
                  padding: '4px 8px',
                  borderRadius: 4,
                  fontSize: 11,
                  backgroundColor: qualifiedSessions >= gate ? '#d4edda' : '#f5f5f5',
                  color: qualifiedSessions >= gate ? '#155724' : '#999',
                  border: `1px solid ${qualifiedSessions >= gate ? '#c3e6cb' : '#e0e0e0'}`,
                }}
              >
                {qualifiedSessions >= gate ? '✓' : ''} {gate.toLocaleString()}
              </div>
            ))}
          </div>
        </Spacings.Stack>

        {!ready && onImportData && (
          <FlatButton
            label="Import historical data to accelerate"
            onClick={onImportData}
          />
        )}
      </Spacings.Stack>
    </div>
  );
}
