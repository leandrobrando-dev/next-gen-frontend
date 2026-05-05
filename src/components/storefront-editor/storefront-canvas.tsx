import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import FlatButton from '@commercetools-uikit/flat-button';
import SelectField from '@commercetools-uikit/select-field';
import type { Canvas, CanvasComponentInstance, CanvasSection } from '../../lib/canvas/types';
import {
  addComponent,
  removeComponent,
  reorderComponents,
  updateComponentProperties,
} from '../../lib/canvas/types';
import type { ComponentSchemaRecord } from '../../lib/schemas/component-schema';
import CanvasComponentCard from './canvas-component-card';
import PropertySidebar from './property-sidebar';
import { useAbility } from '../../permissions/context';

type Props = {
  canvas: Canvas;
  schemas: ComponentSchemaRecord[];
  onChange: (canvas: Canvas) => void;
};

export default function StorefrontCanvas({ canvas, schemas, onChange }: Props) {
  const ability = useAbility();
  const canManage = ability.can('manage', 'Page');

  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [addComponentId, setAddComponentId] = useState('');

  const findSelectedInstance = (): CanvasComponentInstance | null => {
    if (!selectedInstanceId || !selectedSectionId) return null;
    const section = canvas.sections.find((s) => s.sectionId === selectedSectionId);
    return section?.components.find((c) => c.instanceId === selectedInstanceId) ?? null;
  };

  const findSchema = (componentId: string): ComponentSchemaRecord | null =>
    schemas.find((s) => s.componentId === componentId) ?? null;

  const handleAddSection = () => {
    const newSection: CanvasSection = {
      sectionId: uuidv4(),
      label: `Section ${canvas.sections.length + 1}`,
      components: [],
    };
    onChange({ ...canvas, sections: [...canvas.sections, newSection] });
  };

  const handleAddComponent = (sectionId: string) => {
    if (!addComponentId) return;
    const schema = findSchema(addComponentId);
    if (!schema) return;

    const instance: CanvasComponentInstance = {
      instanceId: uuidv4(),
      componentId: addComponentId,
      zone: schema.zone,
      properties: {},
      order: 0,
    };
    onChange(addComponent(canvas, sectionId, instance));
    setAddComponentId('');
  };

  const handleRemoveComponent = (sectionId: string, instanceId: string) => {
    onChange(removeComponent(canvas, sectionId, instanceId));
    if (selectedInstanceId === instanceId) {
      setSelectedInstanceId(null);
      setSelectedSectionId(null);
    }
  };

  const handleMoveComponent = (
    sectionId: string,
    instanceId: string,
    direction: 'up' | 'down'
  ) => {
    const section = canvas.sections.find((s) => s.sectionId === sectionId);
    if (!section) return;
    const ids = section.components.map((c) => c.instanceId);
    const idx = ids.indexOf(instanceId);
    if (direction === 'up' && idx > 0) {
      [ids[idx - 1], ids[idx]] = [ids[idx], ids[idx - 1]];
    } else if (direction === 'down' && idx < ids.length - 1) {
      [ids[idx], ids[idx + 1]] = [ids[idx + 1], ids[idx]];
    }
    onChange(reorderComponents(canvas, sectionId, ids));
  };

  const handlePropertyUpdate = (properties: Record<string, unknown>) => {
    if (!selectedSectionId || !selectedInstanceId) return;
    onChange(
      updateComponentProperties(canvas, selectedSectionId, selectedInstanceId, properties)
    );
  };

  const schemaOptions = schemas.map((s) => ({
    value: s.componentId,
    label: `${s.name} (${s.zone === 'GREEN' ? '🟢' : '🔴'})`,
  }));

  const selectedInstance = findSelectedInstance();
  const selectedSchema = selectedInstance ? findSchema(selectedInstance.componentId) : null;

  return (
    <div style={{ display: 'flex', gap: 0, height: '100%' }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
        <Spacings.Stack scale="l">
          {canvas.sections.length === 0 && (
            <Spacings.Stack scale="m" alignItems="center">
              <Text.Headline as="h3">Empty canvas</Text.Headline>
              <Text.Body>Add a section to start building your page.</Text.Body>
            </Spacings.Stack>
          )}

          {canvas.sections.map((section) => (
            <div
              key={section.sectionId}
              style={{
                border: '1px solid #e0e0e0',
                borderRadius: 8,
                padding: 16,
                backgroundColor: '#f9f9f9',
              }}
            >
              <Spacings.Stack scale="m">
                <Spacings.Inline justifyContent="space-between" alignItems="center">
                  <Text.Subheadline as="h4">{section.label}</Text.Subheadline>
                  <Text.Detail tone="secondary">
                    {section.components.length} component(s)
                  </Text.Detail>
                </Spacings.Inline>

                {section.components.map((instance) => (
                  <CanvasComponentCard
                    key={instance.instanceId}
                    instance={instance}
                    isSelected={selectedInstanceId === instance.instanceId}
                    onSelect={() => {
                      setSelectedInstanceId(instance.instanceId);
                      setSelectedSectionId(section.sectionId);
                    }}
                    onRemove={() => handleRemoveComponent(section.sectionId, instance.instanceId)}
                    onMoveUp={() => handleMoveComponent(section.sectionId, instance.instanceId, 'up')}
                    onMoveDown={() => handleMoveComponent(section.sectionId, instance.instanceId, 'down')}
                    canManage={canManage}
                  />
                ))}

                {canManage && schemas.length > 0 && (
                  <Spacings.Inline scale="m" alignItems="flex-end">
                    <SelectField
                      title="Add component"
                      value={addComponentId}
                      options={schemaOptions}
                      onChange={(e) => setAddComponentId(Array.isArray(e.target.value) ? e.target.value[0] ?? '' : (e.target.value ?? ''))}
                      horizontalConstraint={8}
                    />
                    <FlatButton
                      label="Add"
                      onClick={() => handleAddComponent(section.sectionId)}
                      isDisabled={!addComponentId}
                    />
                  </Spacings.Inline>
                )}
              </Spacings.Stack>
            </div>
          ))}

          {canManage && (
            <FlatButton label="+ Add section" onClick={handleAddSection} />
          )}
        </Spacings.Stack>
      </div>

      {selectedInstance && (
        <PropertySidebar
          instance={selectedInstance}
          schema={selectedSchema}
          onUpdate={handlePropertyUpdate}
          onClose={() => { setSelectedInstanceId(null); setSelectedSectionId(null); }}
          canManage={canManage}
        />
      )}
    </div>
  );
}
