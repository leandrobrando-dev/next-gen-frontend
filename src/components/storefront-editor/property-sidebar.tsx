import { useState, useEffect } from 'react';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import TextField from '@commercetools-uikit/text-field';
import FlatButton from '@commercetools-uikit/flat-button';
import type { CanvasComponentInstance } from '../../lib/canvas/types';
import type { ComponentSchemaRecord } from '../../lib/schemas/component-schema';

type Props = {
  instance: CanvasComponentInstance;
  schema: ComponentSchemaRecord | null;
  onUpdate: (properties: Record<string, unknown>) => void;
  onClose: () => void;
  canManage: boolean;
};

export default function PropertySidebar({
  instance,
  schema,
  onUpdate,
  onClose,
  canManage,
}: Props) {
  const [values, setValues] = useState<Record<string, unknown>>(instance.properties);

  useEffect(() => {
    setValues(instance.properties);
  }, [instance.instanceId]);

  const handleChange = (key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleApply = () => {
    onUpdate(values);
  };

  const properties = schema?.properties ?? [];

  return (
    <div
      style={{
        width: 320,
        borderLeft: '1px solid #e0e0e0',
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        backgroundColor: '#fafafa',
        overflowY: 'auto',
      }}
    >
      <Spacings.Inline justifyContent="space-between" alignItems="center">
        <Text.Subheadline as="h4">Properties</Text.Subheadline>
        <FlatButton label="✕" onClick={onClose} />
      </Spacings.Inline>

      <Text.Detail tone="secondary">{instance.componentId}</Text.Detail>

      {properties.length === 0 ? (
        <Text.Body>No properties defined for this component.</Text.Body>
      ) : (
        <Spacings.Stack scale="m">
          {properties.map((prop) => {
            const isLocked = prop.locked && instance.zone === 'RED' && !canManage;
            return (
              <TextField
                key={prop.name}
                title={prop.name}
                value={String(values[prop.name] ?? '')}
                onChange={(e) => handleChange(prop.name, e.target.value)}
                isDisabled={isLocked}
                hint={isLocked ? 'Locked by Red Zone governance' : prop.hint}
                horizontalConstraint="scale"
              />
            );
          })}
          <FlatButton label="Apply" onClick={handleApply} tone="primary" />
        </Spacings.Stack>
      )}
    </div>
  );
}
