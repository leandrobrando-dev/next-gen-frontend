import {
  useMcQuery,
  useMcMutation,
} from '@commercetools-frontend/application-shell';
import { GRAPHQL_TARGETS } from '@commercetools-frontend/constants';
import { CUSTOM_OBJECT_CONTAINERS } from '../../constants';
import FetchTenantConfigQuery from './fetch-tenant-config.ctp.graphql';
import UpsertTenantConfigMutation from './upsert-tenant-config.ctp.graphql';

export type DataResidency = 'eu-central-1' | 'us-east-1' | 'ap-southeast-1';

export type SsoConfig = {
  provider: 'saml' | 'oidc' | '';
  metadataUrl: string;
  configured: boolean;
};

export type TenantConfig = {
  sso: SsoConfig;
  dataResidency: DataResidency;
  dpaAccepted: boolean;
  dpaAcceptedAt?: string;
  onboardingStep: number;
};

const CONFIG_KEY = 'tenant-config';

const DEFAULT_CONFIG: TenantConfig = {
  sso: { provider: '', metadataUrl: '', configured: false },
  dataResidency: 'eu-central-1',
  dpaAccepted: false,
  onboardingStep: 0,
};

export function useTenantConfig() {
  const { data, loading, refetch } = useMcQuery<{
    customObject: { id: string; version: number; value: TenantConfig } | null;
  }>(FetchTenantConfigQuery, {
    variables: {
      container: CUSTOM_OBJECT_CONTAINERS.TENANT_CONFIG,
      key: CONFIG_KEY,
    },
    context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
  });

  return {
    config: data?.customObject?.value ?? DEFAULT_CONFIG,
    loading,
    refetch,
  };
}

export function useTenantConfigUpsert() {
  const [upsert, { loading }] = useMcMutation<
    { createOrUpdateCustomObject: { id: string; version: number; value: TenantConfig } },
    { container: string; key: string; value: TenantConfig }
  >(UpsertTenantConfigMutation);

  const execute = async (value: TenantConfig) =>
    upsert({
      context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
      variables: {
        container: CUSTOM_OBJECT_CONTAINERS.TENANT_CONFIG,
        key: CONFIG_KEY,
        value,
      },
    });

  return { execute, loading };
}
