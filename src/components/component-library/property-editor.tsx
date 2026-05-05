import { useState } from 'react';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import TextField from '@commercetools-uikit/text-field';
import SelectField from '@commercetools-uikit/select-field';
import FlatButton from '@commercetools-uikit/flat-button';
import type { ComponentProperty } from '../../lib/schemas/component-schema';
import { PROPERTY_TYPE_LABELS } from '../../lib/schemas/component-schema';

const TYPE_OPTIONS = Object.entries(PROPERTY_TYPE_LABELS).map(([value, label]) => ({
  value,
  label,
}));

type Props = {
  properties: ComponentProperty[];
  zone: 'GREEN' | 'RED';
  onChange: (properties: ComponentProperty[]) => void;
};

const emptyProp = (): ComponentProperty => ({
  name: '',
  type: 'string',
  required: false,
  locked: false,
});

export default function PropertyEditor({ properties, zone, onChange }: Props) {
  const [drafts, setDrafts] = useState<ComponentProperty[]>(properties);

  const update = (idx: number, patch: Partial<ComponentProperty>) => {
    const next = drafts.map((p, i) => (i === idx ? { ...p, ...patch } : p));
    setDrafts(next);
    onChange(next);
  };

  const add = () => {
    const next = [...drafts, emptyProp()];
    setDrafts(next);
    onChange(next);
  };

  const remove = (idx: number) => {
    const next = drafts.filter((_, i) => i !== idx);
    setDrafts(next);
    onChange(next);
  };

  return (
    <Spacings.Stack scale="m">
      <Text.Subheadline as="h4">Properties</Text.Subheadline>
      {drafts.map((prop, idx) => (
        <div
          key={idx}
          style={{
            border: '1px solid #e0e0e0',
            borderRadius: 4,
            padding: 12,
            backgroundColor: prop.locked && zone === 'RED' ? '#fff8f8' : '#fff',
          }}
        >
          <Spacings.Stack scale="s">
            <Spacings.Inline scale="m" alignItems="flex-end">
              <TextField
                title="Property name"
                value={prop.name}
                onChange={(e) => update(idx, { name: e.target.value })}
                horizontalConstraint={6}
              />
              <SelectField
                title="Type"
                value={prop.type}
                options={TYPE_OPTIONS}
                onChange={(e) => update(idx, { type: e.target.value as ComponentProperty['type'] })}
                horizontalConstraint={5}
              />
              <FlatButton
                label="Remove"
                onClick={() => remove(idx)}
                tone="critical"
              />
            </Spacings.Inline>
            <Spacings.Inline scale="l">
              <label style={{ display: 'flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={prop.required}
                  onChange={(e) => update(idx, { required: e.target.checked })}
                />
                <Text.Detail>Required</Text.Detail>
              </label>
              {zone === 'RED' && (
                <label style={{ display: 'flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={prop.locked}
                    onChange={(e) => update(idx, { locked: e.target.checked })}
                  />
                  <Text.Detail>Locked (Red Zone — operator cannot override)</Text.Detail>
                </label>
              )}
            </Spacings.Inline>
          </Spacings.Stack>
        </div>
      ))}
      <FlatButton label="+ Add property" onClick={add} />
    </Spacings.Stack>
  );
}
