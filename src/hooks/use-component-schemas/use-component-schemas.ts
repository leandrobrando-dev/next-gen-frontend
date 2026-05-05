import {
  useMcQuery,
  useMcMutation,
} from '@commercetools-frontend/application-shell';
import { GRAPHQL_TARGETS } from '@commercetools-frontend/constants';
import { CUSTOM_OBJECT_CONTAINERS } from '../../constants';
import type { ComponentSchemaRecord, ComponentSchemaPayloadType } from '../../lib/schemas/component-schema';
import FetchComponentSchemasQuery from './fetch-component-schemas.ctp.graphql';
import FetchComponentSchemaQuery from './fetch-component-schema.ctp.graphql';
import UpsertComponentSchemaMutation from './upsert-component-schema.ctp.graphql';
import DeleteComponentSchemaMutation from './delete-component-schema.ctp.graphql';

type RawCustomObject = {
  id: string;
  key: string;
  version: number;
  value: ComponentSchemaPayloadType & {
    version: number;
    publishedAt: string | null;
    createdAt: string;
    tenantId: string;
  };
  createdAt: string;
  lastModifiedAt: string;
};

function toRecord(obj: RawCustomObject): ComponentSchemaRecord {
  return {
    ...obj.value,
    id: obj.id,
    version: obj.version,
    createdAt: obj.createdAt,
  };
}

export function useComponentSchemasFetcher({ limit = 50, offset = 0 } = {}) {
  const { data, loading, error, refetch } = useMcQuery<{
    customObjects: { total: number; count: number; results: RawCustomObject[] };
  }>(FetchComponentSchemasQuery, {
    variables: {
      container: CUSTOM_OBJECT_CONTAINERS.COMPONENT_SCHEMAS,
      limit,
      offset,
    },
    context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
  });

  return {
    schemas: (data?.customObjects?.results ?? []).map(toRecord),
    total: data?.customObjects?.total ?? 0,
    loading,
    error,
    refetch,
  };
}

export function useComponentSchemaFetcher(componentId: string) {
  const { data, loading, error, refetch } = useMcQuery<{
    customObject: RawCustomObject | null;
  }>(FetchComponentSchemaQuery, {
    variables: {
      container: CUSTOM_OBJECT_CONTAINERS.COMPONENT_SCHEMAS,
      key: componentId,
    },
    context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
    skip: !componentId,
  });

  return {
    schema: data?.customObject ? toRecord(data.customObject) : null,
    loading,
    error,
    refetch,
  };
}

export function useComponentSchemaUpsert() {
  const [upsert, { loading }] = useMcMutation<
    { createOrUpdateCustomObject: RawCustomObject },
    { container: string; key: string; value: unknown }
  >(UpsertComponentSchemaMutation);

  const execute = async (
    payload: ComponentSchemaPayloadType,
    options: { publish?: boolean; tenantId: string }
  ) => {
    const now = new Date().toISOString();
    return upsert({
      context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
      variables: {
        container: CUSTOM_OBJECT_CONTAINERS.COMPONENT_SCHEMAS,
        key: payload.componentId,
        value: {
          ...payload,
          tenantId: options.tenantId,
          publishedAt: options.publish ? now : null,
          createdAt: now,
        },
      },
    });
  };

  return { execute, loading };
}

export function useComponentSchemaPublish() {
  const [upsert, { loading }] = useMcMutation<
    { createOrUpdateCustomObject: RawCustomObject },
    { container: string; key: string; value: unknown }
  >(UpsertComponentSchemaMutation);

  const publish = async (schema: ComponentSchemaRecord) => {
    const now = new Date().toISOString();
    return upsert({
      context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
      variables: {
        container: CUSTOM_OBJECT_CONTAINERS.COMPONENT_SCHEMAS,
        key: schema.componentId,
        value: {
          ...schema,
          publishedAt: now,
          version: schema.version + 1,
        },
      },
    });
  };

  return { publish, loading };
}

export function useComponentSchemaDelete() {
  const [remove, { loading }] = useMcMutation<
    { deleteCustomObject: { id: string } },
    { id: string; version: number }
  >(DeleteComponentSchemaMutation);

  const execute = async (id: string, version: number) =>
    remove({
      context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
      variables: { id, version },
    });

  return { execute, loading };
}
