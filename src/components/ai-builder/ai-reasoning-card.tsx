import { useState } from 'react';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import FlatButton from '@commercetools-uikit/flat-button';

type Props = {
  title: string;
  reasoning: string;
  confidence: number;
  expectedOutcome?: string;
  caveats?: string[];
  onAccept?: () => void;
  onModify?: () => void;
  onReject?: () => void;
};

function ConfidenceGauge({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color = pct >= 70 ? '#28a745' : pct >= 40 ? '#ffc107' : '#dc3545';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div
        style={{
          width: 80,
          height: 8,
          borderRadius: 4,
          backgroundColor: '#e0e0e0',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: '100%',
            backgroundColor: color,
            borderRadius: 4,
          }}
        />
      </div>
      <span style={{ color, fontSize: 11 }}>{pct}%</span>
    </div>
  );
}

export default function AIReasoningCard({
  title,
  reasoning,
  confidence,
  expectedOutcome,
  caveats,
  onAccept,
  onModify,
  onReject,
}: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      style={{
        border: '1px solid #e0e0e0',
        borderRadius: 8,
        padding: 16,
        backgroundColor: '#fff',
      }}
    >
      <Spacings.Stack scale="m">
        <Spacings.Inline justifyContent="space-between" alignItems="flex-start">
          <Text.Body isBold>{title}</Text.Body>
          <ConfidenceGauge value={confidence} />
        </Spacings.Inline>

        <Text.Body>{reasoning}</Text.Body>

        {expectedOutcome && (
          <div style={{ backgroundColor: '#f0f6ff', padding: 8, borderRadius: 4 }}>
            <Text.Detail>
              <strong>Expected outcome:</strong> {expectedOutcome}
            </Text.Detail>
          </div>
        )}

        {caveats && caveats.length > 0 && (
          <div>
            <FlatButton
              label={expanded ? 'Hide caveats' : `Show ${caveats.length} caveat(s)`}
              onClick={() => setExpanded((p) => !p)}
            />
            {expanded && (
              <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {caveats.map((c, i) => (
                  <Text.Detail key={i} tone="secondary">
                    ⚠ {c}
                  </Text.Detail>
                ))}
              </div>
            )}
          </div>
        )}

        {(onAccept || onModify || onReject) && (
          <Spacings.Inline scale="s">
            {onAccept && <FlatButton label="Accept" onClick={onAccept} tone="primary" />}
            {onModify && <FlatButton label="Modify" onClick={onModify} />}
            {onReject && <FlatButton label="Reject" onClick={onReject} tone="critical" />}
          </Spacings.Inline>
        )}
      </Spacings.Stack>
    </div>
  );
}
