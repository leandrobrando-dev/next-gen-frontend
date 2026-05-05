import { useState } from 'react';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import FlatButton from '@commercetools-uikit/flat-button';
import ConfidenceCard from './confidence-card';
import type { Hypothesis } from '../../lib/schemas/experiments';
import { useAbility } from '../../permissions/context';

type SortBy = 'confidence' | 'impact' | 'newest';

type Props = {
  pageTitle: string;
  qualifiedSessions: number;
  recommendations: Hypothesis[];
  onApply: (hypothesis: Hypothesis) => void;
  onGeneratePR: (hypothesis: Hypothesis) => void;
  onSkip: (hypothesis: Hypothesis) => void;
};

const SORT_OPTIONS: Array<{ value: SortBy; label: string }> = [
  { value: 'confidence', label: 'Confidence' },
  { value: 'newest', label: 'Newest' },
];

export default function RecommendationPanel({
  pageTitle,
  qualifiedSessions,
  recommendations,
  onApply,
  onGeneratePR,
  onSkip,
}: Props) {
  const ability = useAbility();
  const canManage = ability.can('manage', 'Page');
  const [sortBy, setSortBy] = useState<SortBy>('confidence');

  const active = recommendations.filter((h) => !h.skippedAt && h.currentConfidenceScore > 0.1);
  const retired = recommendations.filter((h) => !!h.skippedAt || h.currentConfidenceScore <= 0.1);

  const sorted = [...active].sort((a, b) => {
    if (sortBy === 'confidence') return b.currentConfidenceScore - a.currentConfidenceScore;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div
      style={{
        width: 380,
        position: 'fixed',
        right: 0,
        top: 0,
        bottom: 0,
        backgroundColor: '#fff',
        borderLeft: '1px solid #e0e0e0',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 400,
        boxShadow: '-4px 0 12px rgba(0,0,0,0.08)',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid #e0e0e0',
        }}
      >
        <Spacings.Inline justifyContent="space-between" alignItems="center">
          <Spacings.Stack scale="xs">
            <Text.Body isBold>
              {sorted.length} recommendation{sorted.length !== 1 ? 's' : ''} for {pageTitle}
            </Text.Body>
          </Spacings.Stack>
          <div style={{ display: 'flex', gap: 4 }}>
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setSortBy(opt.value)}
                style={{
                  padding: '2px 8px',
                  borderRadius: 4,
                  border: '1px solid #ccc',
                  backgroundColor: sortBy === opt.value ? '#0059a8' : 'transparent',
                  color: sortBy === opt.value ? '#fff' : '#333',
                  fontSize: 11,
                  cursor: 'pointer',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </Spacings.Inline>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
        <Spacings.Stack scale="m">
          {sorted.length === 0 && qualifiedSessions < 2000 && (
            <Spacings.Stack scale="s" alignItems="center">
              <Text.Body isBold>Building your data foundation</Text.Body>
              <Text.Detail>
                {qualifiedSessions.toLocaleString()} / 2,000 qualified sessions
              </Text.Detail>
              <Text.Detail tone="secondary">
                Recommendations unlock at 2,000 sessions.
              </Text.Detail>
            </Spacings.Stack>
          )}

          {sorted.length === 0 && qualifiedSessions >= 2000 && (
            <Text.Body>Generating your first recommendations…</Text.Body>
          )}

          {sorted.map((hypothesis) => (
            <div key={hypothesis.id}>
              <ConfidenceCard hypothesis={hypothesis} />
              {canManage && (
                <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                  <FlatButton label="Apply" onClick={() => onApply(hypothesis)} tone="primary" />
                  <FlatButton label="Generate PR" onClick={() => onGeneratePR(hypothesis)} />
                  <FlatButton label="Skip" onClick={() => onSkip(hypothesis)} />
                </div>
              )}
            </div>
          ))}

          {retired.length > 0 && (
            <details>
              <summary
                style={{ cursor: 'pointer', fontSize: 13, color: '#666', padding: '8px 0' }}
              >
                Tried & Retired ({retired.length})
              </summary>
              <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {retired.map((h) => (
                  <div
                    key={h.id}
                    style={{
                      padding: 8,
                      borderRadius: 4,
                      backgroundColor: '#f5f5f5',
                      fontSize: 12,
                    }}
                  >
                    <Spacings.Inline justifyContent="space-between">
                      <span>{h.hypothesis}</span>
                      {h.failureTaxonomy && (
                        <span
                          style={{
                            padding: '1px 6px',
                            borderRadius: 3,
                            backgroundColor: '#e0e0e0',
                            fontSize: 10,
                          }}
                        >
                          {h.failureTaxonomy}
                        </span>
                      )}
                    </Spacings.Inline>
                  </div>
                ))}
              </div>
            </details>
          )}
        </Spacings.Stack>
      </div>
    </div>
  );
}
