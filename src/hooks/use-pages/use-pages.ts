import {
  useMcQuery,
  useMcMutation,
} from '@commercetools-frontend/application-shell';
import { GRAPHQL_TARGETS } from '@commercetools-frontend/constants';
import type { Page, PageDraft, Canvas, PageStatus } from '../../lib/canvas/types';
import { createEmptyCanvas } from '../../lib/canvas/types';
import FetchPagesQuery from './fetch-pages.ctp.graphql';
import UpsertPageMutation from './upsert-page.ctp.graphql';
import DeletePageMutation from './delete-page.ctp.graphql';

const PAGES_CONTAINER = 'nextgen-pages';

type RawPageObject = {
  id: string;
  key: string;
  version: number;
  value: Omit<Page, 'id' | 'version'>;
  createdAt: string;
  lastModifiedAt: string;
};

function toPage(obj: RawPageObject): Page {
  return {
    ...obj.value,
    id: obj.id,
    version: obj.version,
    createdAt: obj.createdAt,
    updatedAt: obj.lastModifiedAt,
  };
}

export function usePagesFetcher(workspaceId: string) {
  const { data, loading, error, refetch } = useMcQuery<{
    customObjects: { total: number; results: RawPageObject[] };
  }>(FetchPagesQuery, {
    variables: { container: `${PAGES_CONTAINER}-${workspaceId}`, limit: 100 },
    context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
    skip: !workspaceId,
  });

  return {
    pages: (data?.customObjects?.results ?? []).map(toPage),
    total: data?.customObjects?.total ?? 0,
    loading,
    error,
    refetch,
  };
}

export function usePageUpsert() {
  const [upsert, { loading }] = useMcMutation<
    { createOrUpdateCustomObject: RawPageObject },
    { container: string; key: string; value: unknown }
  >(UpsertPageMutation);

  const save = async (
    page: PageDraft & { tenantId: string; status?: PageStatus; canvas?: Canvas }
  ) => {
    const now = new Date().toISOString();
    return upsert({
      context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
      variables: {
        container: `${PAGES_CONTAINER}-${page.workspaceId}`,
        key: page.slug,
        value: {
          slug: page.slug,
          title: page.title,
          workspaceId: page.workspaceId,
          tenantId: page.tenantId,
          canvas: page.canvas ?? createEmptyCanvas(),
          status: page.status ?? 'DRAFT',
          publishedAt: null,
          createdAt: now,
          updatedAt: now,
        },
      },
    });
  };

  const publish = async (page: Page) => {
    const now = new Date().toISOString();
    return upsert({
      context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
      variables: {
        container: `${PAGES_CONTAINER}-${page.workspaceId}`,
        key: page.slug,
        value: {
          ...page,
          status: 'PUBLISHED' as PageStatus,
          publishedAt: now,
          updatedAt: now,
        },
      },
    });
  };

  const stage = async (page: Page) => {
    return upsert({
      context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
      variables: {
        container: `${PAGES_CONTAINER}-${page.workspaceId}`,
        key: page.slug,
        value: { ...page, status: 'STAGED' as PageStatus, updatedAt: new Date().toISOString() },
      },
    });
  };

  return { save, publish, stage, loading };
}

export function usePageDelete() {
  const [remove, { loading }] = useMcMutation<
    { deleteCustomObject: { id: string } },
    { id: string; version: number }
  >(DeletePageMutation);

  const execute = (id: string, version: number) =>
    remove({
      context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
      variables: { id, version },
    });

  return { execute, loading };
}
