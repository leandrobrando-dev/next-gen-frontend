import { useState } from 'react';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import FlatButton from '@commercetools-uikit/flat-button';
import { useTenantConfig, useTenantConfigUpsert } from '../../hooks/use-tenant-config';
import { useAbility } from '../../permissions/context';
import SsoConfigPanel from './sso-config-panel';
import UsageDashboard from './usage-dashboard';
import type { SsoConfig } from '../../lib/schemas/enterprise';

type Tab = 'sso' | 'usage' | 'dpa' | 'scim';

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'sso', label: 'SSO / Identity' },
  { id: 'scim', label: 'SCIM Provisioning' },
  { id: 'dpa', label: 'DPA & Compliance' },
  { id: 'usage', label: 'Usage Dashboard' },
];

const EnterpriseAdmin = () => {
  const ability = useAbility();
  const canManage = ability.can('manage', 'Tenant');
  const [activeTab, setActiveTab] = useState<Tab>('sso');
  const { config, loading, refetch } = useTenantConfig();
  const { execute, loading: saving } = useTenantConfigUpsert();

  const handleSsoSave = async (ssoConfig: SsoConfig) => {
    await execute({ ...config, sso: ssoConfig });
    refetch();
  };

  const handleDpaAccept = async () => {
    await execute({
      ...config,
      dpaAccepted: true,
      dpaAcceptedAt: new Date().toISOString(),
    });
    refetch();
  };

  if (loading) return <Text.Body>Loading…</Text.Body>;

  const mockUsage = {
    pagesPublished: 12,
    componentsTotal: 8,
    experimentsUsed: 3,
    experimentsLimit: 10,
    storageUsedMb: 142,
    apiCallsThisMonth: 47823,
    lastUpdatedAt: new Date().toISOString(),
  };

  return (
    <Spacings.Stack scale="l">
      <Text.Headline as="h2">Enterprise Administration</Text.Headline>

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid #e0e0e0' }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '8px 16px',
              border: 'none',
              borderBottom: activeTab === tab.id ? '2px solid #0059a8' : '2px solid transparent',
              backgroundColor: 'transparent',
              cursor: 'pointer',
              color: activeTab === tab.id ? '#0059a8' : '#333',
              fontWeight: activeTab === tab.id ? 600 : 400,
              fontSize: 14,
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'sso' && (
        <SsoConfigPanel
          config={config.sso}
          onSave={handleSsoSave}
          canManage={canManage}
        />
      )}

      {activeTab === 'scim' && (
        <Spacings.Stack scale="m">
          <Text.Subheadline as="h4">SCIM 2.0 User Provisioning</Text.Subheadline>
          <Text.Body>
            Automatically provision and deprovision users from your identity provider.
          </Text.Body>
          <div
            style={{
              border: '1px solid #e0e0e0',
              borderRadius: 6,
              padding: 16,
              backgroundColor: '#f9f9f9',
            }}
          >
            <Spacings.Stack scale="s">
              <Text.Detail>SCIM Endpoint:</Text.Detail>
              <code style={{ fontSize: 12, fontFamily: 'monospace' }}>
                https://nextgen.commercetools.app/scim/v2
              </code>
              <Text.Detail tone="secondary">
                Configure this endpoint in your IdP with a bearer token. Contact your admin to
                generate a SCIM token.
              </Text.Detail>
            </Spacings.Stack>
          </div>
          {canManage && (
            <FlatButton label="Generate SCIM token" onClick={() => alert('Token generation via API')} />
          )}
        </Spacings.Stack>
      )}

      {activeTab === 'dpa' && (
        <Spacings.Stack scale="m">
          <Text.Subheadline as="h4">Data Processing Agreement</Text.Subheadline>
          {config.dpaAccepted ? (
            <Spacings.Stack scale="s">
              <Text.Body tone="positive">
                ✓ DPA accepted on {config.dpaAcceptedAt ? new Date(config.dpaAcceptedAt).toLocaleDateString() : '—'}
              </Text.Body>
              <Text.Detail>
                Data Residency: {config.dataResidency}
              </Text.Detail>
              <Text.Detail>
                All personal data processed through this platform is subject to the standard DPA.
              </Text.Detail>
            </Spacings.Stack>
          ) : (
            <Spacings.Stack scale="m">
              <Text.Body tone="negative">
                ⚠ DPA not yet accepted. Complete enterprise onboarding to accept the DPA.
              </Text.Body>
              {canManage && (
                <FlatButton
                  label="Accept DPA now"
                  onClick={handleDpaAccept}
                  isDisabled={saving}
                  tone="primary"
                />
              )}
            </Spacings.Stack>
          )}
        </Spacings.Stack>
      )}

      {activeTab === 'usage' && <UsageDashboard metrics={mockUsage} />}
    </Spacings.Stack>
  );
};
EnterpriseAdmin.displayName = 'EnterpriseAdmin';

export default EnterpriseAdmin;
