import { useState } from 'react';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import TextField from '@commercetools-uikit/text-field';
import SelectField from '@commercetools-uikit/select-field';
import FlatButton from '@commercetools-uikit/flat-button';
import type { SsoConfig } from '../../lib/schemas/enterprise';

const PROVIDER_OPTIONS = [
  { value: '', label: 'Not configured' },
  { value: 'saml', label: 'SAML 2.0' },
  { value: 'oidc', label: 'OpenID Connect (OIDC)' },
];

type Props = {
  config: SsoConfig;
  onSave: (config: SsoConfig) => Promise<void>;
  canManage: boolean;
};

export default function SsoConfigPanel({ config, onSave, canManage }: Props) {
  const [provider, setProvider] = useState(config.provider);
  const [metadataUrl, setMetadataUrl] = useState(config.metadataUrl ?? '');
  const [clientId, setClientId] = useState(config.clientId ?? '');
  const [issuer, setIssuer] = useState(config.issuer ?? '');
  const [saving, setSaving] = useState(false);
  const [testStatus, setTestStatus] = useState(config.testStatus);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        provider: provider as SsoConfig['provider'],
        metadataUrl,
        clientId,
        issuer,
        configured: !!provider && (!!metadataUrl || (!!clientId && !!issuer)),
        testStatus,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTestStatus('untested');
    try {
      const response = await fetch('/api/enterprise/sso/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, metadataUrl, clientId, issuer }),
      });
      setTestStatus(response.ok ? 'success' : 'failure');
    } catch {
      setTestStatus('failure');
    }
  };

  const statusColor = {
    success: '#28a745',
    failure: '#dc3545',
    untested: '#6c757d',
  }[testStatus];

  return (
    <Spacings.Stack scale="l">
      <Spacings.Inline justifyContent="space-between" alignItems="center">
        <Text.Subheadline as="h4">Single Sign-On (SAML 2.0 / OIDC)</Text.Subheadline>
        <span style={{ color: statusColor, fontSize: 12, fontWeight: 600 }}>
          {testStatus === 'success' ? '✓ Connected' : testStatus === 'failure' ? '✗ Failed' : '◌ Untested'}
        </span>
      </Spacings.Inline>

      <SelectField
        title="Identity Provider Protocol"
        value={provider}
        options={PROVIDER_OPTIONS}
        onChange={(e) => setProvider(e.target.value as SsoConfig['provider'])}
        isDisabled={!canManage}
        horizontalConstraint={8}
      />

      {provider === 'saml' && (
        <TextField
          title="Federation Metadata URL"
          value={metadataUrl}
          onChange={(e) => setMetadataUrl(e.target.value)}
          hint="e.g. https://login.microsoftonline.com/{tenant}/federationmetadata/2007-06/federationmetadata.xml"
          isDisabled={!canManage}
          horizontalConstraint={13}
        />
      )}

      {provider === 'oidc' && (
        <>
          <TextField
            title="Issuer (Discovery URL)"
            value={issuer}
            onChange={(e) => setIssuer(e.target.value)}
            hint="e.g. https://accounts.google.com or https://your-okta-domain/.well-known/openid-configuration"
            isDisabled={!canManage}
            horizontalConstraint={13}
          />
          <TextField
            title="Client ID"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            isDisabled={!canManage}
            horizontalConstraint={8}
          />
        </>
      )}

      {canManage && provider && (
        <Spacings.Inline scale="m">
          <FlatButton label="Save" onClick={handleSave} isDisabled={saving} tone="primary" />
          <FlatButton label="Test connection" onClick={handleTest} />
        </Spacings.Inline>
      )}
    </Spacings.Stack>
  );
}
