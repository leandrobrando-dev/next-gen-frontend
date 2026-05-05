import { useState } from 'react';
import { useApplicationContext } from '@commercetools-frontend/application-shell-connectors';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import DataTable from '@commercetools-uikit/data-table';
import FlatButton from '@commercetools-uikit/flat-button';
import {
  useComponentSchemasFetcher,
  useComponentSchemaDelete,
} from '../../hooks/use-component-schemas';
import type { ComponentSchemaRecord } from '../../lib/schemas/component-schema';
import ZoneBadge from './zone-badge';
import SchemaForm from './schema-form';
import { Can } from '../../permissions/context';

type ViewMode = 'list' | 'create' | 'edit';

const columns = [
  { key: 'componentId', label: 'Component ID' },
  { key: 'name', label: 'Name' },
  { key: 'zone', label: 'Zone' },
  { key: 'version', label: 'Version' },
  { key: 'publishedAt', label: 'Published' },
  { key: 'actions', label: '' },
];

function formatDate(dateStr: string | null) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString();
}

const ComponentLibrary = () => {
  const { projectKey } = useApplicationContext((ctx) => ({
    projectKey: ctx.project?.key ?? '',
  }));

  const { schemas, total, loading, refetch } = useComponentSchemasFetcher();
  const { execute: deleteSchema, loading: deleting } = useComponentSchemaDelete();

  const [mode, setMode] = useState<ViewMode>('list');
  const [selected, setSelected] = useState<ComponentSchemaRecord | null>(null);
  const [zoneFilter, setZoneFilter] = useState<'ALL' | 'GREEN' | 'RED'>('ALL');

  const filtered: ComponentSchemaRecord[] = zoneFilter === 'ALL' ? schemas : schemas.filter((s: ComponentSchemaRecord) => s.zone === zoneFilter);

  const handleEdit = (schema: ComponentSchemaRecord) => {
    setSelected(schema);
    setMode('edit');
  };

  const handleDelete = async (schema: ComponentSchemaRecord) => {
    if (!confirm(`Delete "${schema.name}"?`)) return;
    await deleteSchema(schema.id, schema.version);
    refetch();
  };

  const handleSaved = () => {
    setMode('list');
    setSelected(null);
    refetch();
  };

  if (mode === 'create' || mode === 'edit') {
    return (
      <SchemaForm
        initial={mode === 'edit' ? selected ?? undefined : undefined}
        tenantId={projectKey}
        onSaved={handleSaved}
        onCancel={() => { setMode('list'); setSelected(null); }}
      />
    );
  }

  return (
    <Spacings.Stack scale="l">
      <Spacings.Inline justifyContent="space-between" alignItems="center">
        <Spacings.Stack scale="xs">
          <Text.Headline as="h2">Component Library</Text.Headline>
          <Text.Detail>{total} component schemas</Text.Detail>
        </Spacings.Stack>
        <Can I="manage" a="ComponentLibrary">
          <FlatButton
            label="+ New Component"
            onClick={() => setMode('create')}
            tone="primary"
          />
        </Can>
      </Spacings.Inline>

      {/* Zone filter */}
      <Spacings.Inline scale="m">
        {(['ALL', 'GREEN', 'RED'] as const).map((z) => (
          <FlatButton
            key={z}
            label={z === 'ALL' ? 'All Zones' : z === 'GREEN' ? '🟢 Green Zone' : '🔴 Red Zone'}
            onClick={() => setZoneFilter(z)}
            isDisabled={zoneFilter === z}
          />
        ))}
      </Spacings.Inline>

      {loading ? (
        <Text.Body>Loading component schemas…</Text.Body>
      ) : filtered.length === 0 ? (
        <Spacings.Stack scale="m" alignItems="center">
          <Text.Headline as="h3">No components yet</Text.Headline>
          <Text.Body>
            Create your first component schema to start building the governed library.
          </Text.Body>
        </Spacings.Stack>
      ) : (
        <DataTable<ComponentSchemaRecord>
          columns={columns}
          rows={filtered}
          itemRenderer={(row, { key: col }) => {
            if (col === 'zone') return <ZoneBadge zone={row.zone} />;
            if (col === 'publishedAt') return formatDate(row.publishedAt);
            if (col === 'actions') {
              return (
                <Spacings.Inline scale="s">
                  <FlatButton label="Edit" onClick={() => handleEdit(row)} />
                  <Can I="manage" a="ComponentLibrary">
                    <FlatButton
                      label="Delete"
                      onClick={() => handleDelete(row)}
                      isDisabled={deleting}
                      tone="critical"
                    />
                  </Can>
                </Spacings.Inline>
              );
            }
            return String((row as Record<string, unknown>)[col] ?? '');
          }}
        />
      )}
    </Spacings.Stack>
  );
};
ComponentLibrary.displayName = 'ComponentLibrary';

export default ComponentLibrary;
