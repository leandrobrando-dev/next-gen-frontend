import type { ApolloError } from '@apollo/client';
import {
  useMcQuery,
  useMcMutation,
} from '@commercetools-frontend/application-shell';
import { GRAPHQL_TARGETS } from '@commercetools-frontend/constants';
import { CUSTOM_OBJECT_CONTAINERS } from '../../constants';
import FetchTeamRolesQuery from './fetch-team-roles.ctp.graphql';
import UpsertTeamRoleMutation from './upsert-team-role.ctp.graphql';
import type { PlatformRole } from '../../permissions/ability';

export type TeamRoleEntry = {
  id: string;
  key: string;
  version: number;
  value: { role: PlatformRole; displayName?: string };
};

type FetchTeamRolesResult = {
  entries: TeamRoleEntry[];
  error?: ApolloError;
  loading: boolean;
  refetch: () => void;
};

export function useTeamRolesFetcher(): FetchTeamRolesResult {
  const { data, error, loading, refetch } = useMcQuery<{
    customObjects: { total: number; results: TeamRoleEntry[] };
  }>(FetchTeamRolesQuery, {
    variables: {
      container: CUSTOM_OBJECT_CONTAINERS.PLATFORM_ROLES,
      limit: 200,
    },
    context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
  });

  return {
    entries: data?.customObjects?.results ?? [],
    error,
    loading,
    refetch,
  };
}

export function useTeamRoleUpsert() {
  const [upsert, { loading }] = useMcMutation<
    { createOrUpdateCustomObject: TeamRoleEntry },
    { container: string; key: string; value: { role: PlatformRole; displayName?: string } }
  >(UpsertTeamRoleMutation);

  const execute = async (
    key: string,
    role: PlatformRole,
    displayName?: string
  ) => {
    return upsert({
      context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
      variables: {
        container: CUSTOM_OBJECT_CONTAINERS.PLATFORM_ROLES,
        key,
        value: { role, displayName },
      },
    });
  };

  return { execute, loading };
}
