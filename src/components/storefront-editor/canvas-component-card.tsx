import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import FlatButton from '@commercetools-uikit/flat-button';
import ZoneBadge from '../component-library/zone-badge';
import type { CanvasComponentInstance } from '../../lib/canvas/types';

type Props = {
  instance: CanvasComponentInstance;
  isSelected: boolean;
  onSelect: () => void;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  canManage: boolean;
};

export default function CanvasComponentCard({
  instance,
  isSelected,
  onSelect,
  onRemove,
  onMoveUp,
  onMoveDown,
  canManage,
}: Props) {
  return (
    <div
      onClick={onSelect}
      style={{
        border: `2px solid ${isSelected ? '#0059a8' : '#e0e0e0'}`,
        borderRadius: 6,
        padding: '12px 16px',
        cursor: 'pointer',
        backgroundColor: isSelected ? '#f0f6ff' : '#fff',
        userSelect: 'none',
      }}
    >
      <Spacings.Inline justifyContent="space-between" alignItems="center">
        <Spacings.Stack scale="xs">
          <Spacings.Inline scale="s" alignItems="center">
            <Text.Body isBold>{instance.componentId}</Text.Body>
            <ZoneBadge zone={instance.zone} />
          </Spacings.Inline>
          <Text.Detail tone="secondary">
            {Object.keys(instance.properties).length} properties configured
          </Text.Detail>
        </Spacings.Stack>
        {canManage && (
          <Spacings.Inline scale="s">
            <FlatButton label="↑" onClick={(e) => { e.stopPropagation(); onMoveUp(); }} />
            <FlatButton label="↓" onClick={(e) => { e.stopPropagation(); onMoveDown(); }} />
            <FlatButton label="Remove" tone="critical" onClick={(e) => { e.stopPropagation(); onRemove(); }} />
          </Spacings.Inline>
        )}
      </Spacings.Inline>
    </div>
  );
}
