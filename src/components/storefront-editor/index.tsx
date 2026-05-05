import { useState } from 'react';
import { useApplicationContext } from '@commercetools-frontend/application-shell-connectors';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import FlatButton from '@commercetools-uikit/flat-button';
import TextField from '@commercetools-uikit/text-field';
import DataTable from '@commercetools-uikit/data-table';
import { usePagesFetcher, usePageUpsert, usePageDelete } from '../../hooks/use-pages';
import { useComponentSchemasFetcher } from '../../hooks/use-component-schemas';
import type { Page, Canvas } from '../../lib/canvas/types';
import StorefrontCanvas from './storefront-canvas';
import PageStatusBadge from './page-status-badge';
import { Can } from '../../permissions/context';

type ViewMode = 'list' | 'edit';

const columns = [
  { key: 'title', label: 'Page Title' },
  { key: 'slug', label: 'Slug' },
  { key: 'status', label: 'Status' },
  { key: 'updatedAt', label: 'Last Modified' },
  { key: 'actions', label: '' },
];

const WORKSPACE_ID = 'default';

const StorefrontEditor = () => {
  const { projectKey } = useApplicationContext((ctx) => ({
    projectKey: ctx.project?.key ?? '',
  }));

  const { pages, loading, refetch } = usePagesFetcher(WORKSPACE_ID);
  const { save, publish, stage, loading: saving } = usePageUpsert();
  const { execute: deletePage } = usePageDelete();
  const { schemas } = useComponentSchemasFetcher();

  const [mode, setMode] = useState<ViewMode>('list');
  const [editingPage, setEditingPage] = useState<Page | null>(null);
  const [canvas, setCanvas] = useState<Canvas | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');

  const handleCreatePage = async () => {
    if (!newTitle || !newSlug) return;
    await save({
      slug: newSlug,
      title: newTitle,
      workspaceId: WORKSPACE_ID,
      tenantId: projectKey,
    });
    setNewTitle('');
    setNewSlug('');
    refetch();
  };

  const handleOpenEditor = (page: Page) => {
    setEditingPage(page);
    setCanvas(page.canvas);
    setMode('edit');
  };

  const handleSaveDraft = async () => {
    if (!editingPage || !canvas) return;
    await save({ ...editingPage, canvas, tenantId: projectKey });
    refetch();
  };

  const handleStage = async () => {
    if (!editingPage || !canvas) return;
    await stage({ ...editingPage, canvas });
    refetch();
  };

  const handlePublish = async () => {
    if (!editingPage || !canvas) return;
    await publish({ ...editingPage, canvas });
    refetch();
    setMode('list');
  };

  if (mode === 'edit' && editingPage && canvas) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        {/* Toolbar */}
        <div
          style={{
            borderBottom: '1px solid #e0e0e0',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            backgroundColor: '#fff',
          }}
        >
          <FlatButton label="← Back" onClick={() => { setMode('list'); setEditingPage(null); }} />
          <Text.Body isBold>{editingPage.title}</Text.Body>
          <PageStatusBadge status={editingPage.status} />
          <div style={{ flex: 1 }} />
          <Can I="create" a="Page">
            <FlatButton label="Save draft" onClick={handleSaveDraft} isDisabled={saving} />
            <FlatButton label="Stage" onClick={handleStage} isDisabled={saving} />
            <FlatButton
              label="Publish"
              onClick={handlePublish}
              isDisabled={saving}
              tone="primary"
            />
          </Can>
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <StorefrontCanvas
            canvas={canvas}
            schemas={schemas}
            onChange={setCanvas}
          />
        </div>
      </div>
    );
  }

  return (
    <Spacings.Stack scale="l">
      <Text.Headline as="h2">Storefront Editor</Text.Headline>

      <Spacings.Stack scale="m">
        <Text.Subheadline as="h4">Create new page</Text.Subheadline>
        <Spacings.Inline scale="m" alignItems="flex-end">
          <TextField
            title="Page title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            horizontalConstraint={8}
          />
          <TextField
            title="Slug"
            value={newSlug}
            onChange={(e) => setNewSlug(e.target.value)}
            hint="URL path (e.g. /home)"
            horizontalConstraint={6}
          />
          <FlatButton
            label="Create page"
            onClick={handleCreatePage}
            isDisabled={!newTitle || !newSlug || saving}
          />
        </Spacings.Inline>
      </Spacings.Stack>

      {loading ? (
        <Text.Body>Loading pages…</Text.Body>
      ) : (
        <DataTable<Page>
          columns={columns}
          rows={pages}
          itemRenderer={(row, { key: col }) => {
            if (col === 'status') return <PageStatusBadge status={row.status} />;
            if (col === 'updatedAt')
              return new Date(row.updatedAt).toLocaleDateString();
            if (col === 'actions') {
              return (
                <Spacings.Inline scale="s">
                  <FlatButton label="Edit" onClick={() => handleOpenEditor(row)} />
                  <Can I="manage" a="Page">
                    <FlatButton
                      label="Delete"
                      tone="critical"
                      onClick={async () => {
                        if (!confirm(`Delete "${row.title}"?`)) return;
                        await deletePage(row.id, row.version);
                        refetch();
                      }}
                    />
                  </Can>
                </Spacings.Inline>
              );
            }
            return String((row as unknown as Record<string, unknown>)[col] ?? '');
          }}
        />
      )}
    </Spacings.Stack>
  );
};
StorefrontEditor.displayName = 'StorefrontEditor';

export default StorefrontEditor;
