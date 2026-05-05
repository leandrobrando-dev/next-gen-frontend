import { useState } from 'react';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import TextField from '@commercetools-uikit/text-field';
import SelectField from '@commercetools-uikit/select-field';
import FlatButton from '@commercetools-uikit/flat-button';
import PropertyEditor from './property-editor';
import ZoneBadge from './zone-badge';
import type {
  ComponentSchemaPayloadType,
  ComponentSchemaRecord,
  ComponentProperty,
} from '../../lib/schemas/component-schema';
import { ComponentSchemaPayload } from '../../lib/schemas/component-schema';
import {
  useComponentSchemaUpsert,
  useComponentSchemaPublish,
} from '../../hooks/use-component-schemas';

type Props = {
  initial?: ComponentSchemaRecord;
  tenantId: string;
  onSaved: () => void;
  onCancel: () => void;
};

const ZONE_OPTIONS = [
  { value: 'GREEN', label: 'Green Zone — operator-editable' },
  { value: 'RED', label: 'Red Zone — developer-governed' },
];

export default function SchemaForm({ initial, tenantId, onSaved, onCancel }: Props) {
  const isEdit = !!initial;
  const { execute, loading: saving } = useComponentSchemaUpsert();
  const { publish, loading: publishing } = useComponentSchemaPublish();

  const [componentId, setComponentId] = useState(initial?.componentId ?? '');
  const [name, setName] = useState(initial?.name ?? '');
  const [zone, setZone] = useState<'GREEN' | 'RED'>(initial?.zone ?? 'GREEN');
  const [properties, setProperties] = useState<ComponentProperty[]>(
    initial?.properties ?? []
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): ComponentSchemaPayloadType | null => {
    const result = ComponentSchemaPayload.safeParse({
      componentId,
      name,
      zone,
      properties,
      clvVariants: initial?.clvVariants ?? [],
    });
    if (!result.success) {
      const errs: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        errs[issue.path[0]?.toString() ?? 'root'] = issue.message;
      });
      setErrors(errs);
      return null;
    }
    setErrors({});
    return result.data;
  };

  const handleSave = async () => {
    const payload = validate();
    if (!payload) return;
    await execute(payload, { tenantId });
    onSaved();
  };

  const handleSaveAndPublish = async () => {
    const payload = validate();
    if (!payload) return;
    await execute(payload, { publish: true, tenantId });
    onSaved();
  };

  const handlePublishExisting = async () => {
    if (!initial) return;
    await publish(initial);
    onSaved();
  };

  return (
    <Spacings.Stack scale="l">
      <Spacings.Inline alignItems="center" scale="m">
        <Text.Headline as="h2">
          {isEdit ? `Edit: ${initial.name}` : 'New Component Schema'}
        </Text.Headline>
        {isEdit && <ZoneBadge zone={initial.zone} />}
      </Spacings.Inline>

      <Spacings.Stack scale="m">
        <TextField
          title="Component ID"
          value={componentId}
          onChange={(e) => setComponentId(e.target.value)}
          isDisabled={isEdit}
          hint="Lowercase alphanumeric with hyphens (e.g. hero-banner)"
          errors={{ missing: !!errors.componentId }}
          renderError={() => errors.componentId ?? ''}
          horizontalConstraint={8}
        />
        <TextField
          title="Display name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          errors={{ missing: !!errors.name }}
          renderError={() => errors.name ?? ''}
          horizontalConstraint={13}
        />
        <SelectField
          title="Governance zone"
          value={zone}
          options={ZONE_OPTIONS}
          onChange={(e) => setZone(e.target.value as 'GREEN' | 'RED')}
          hint="Green Zone: operators can edit. Red Zone: developer-governed, locked fields enforced."
          horizontalConstraint={10}
        />
      </Spacings.Stack>

      <PropertyEditor
        properties={properties}
        zone={zone}
        onChange={setProperties}
      />

      <Spacings.Inline scale="m">
        <FlatButton
          label="Save draft"
          onClick={handleSave}
          isDisabled={saving || publishing}
        />
        <FlatButton
          label={isEdit ? 'Save & publish' : 'Create & publish'}
          onClick={isEdit ? handlePublishExisting : handleSaveAndPublish}
          isDisabled={saving || publishing}
          tone="primary"
        />
        <FlatButton label="Cancel" onClick={onCancel} />
      </Spacings.Inline>
    </Spacings.Stack>
  );
}
