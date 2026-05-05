import { useState } from 'react';
import { useIntl, defineMessages, FormattedMessage } from 'react-intl';
import { useFeatureToggle } from '@commercetools-frontend/application-shell';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import FlatButton from '@commercetools-uikit/flat-button';
import SelectField from '@commercetools-uikit/select-field';
import TextField from '@commercetools-uikit/text-field';
import {
  useTenantConfig,
  useTenantConfigUpsert,
  type DataResidency,
} from '../../hooks/use-tenant-config';

const FEATURE_FLAG = 'procurement-onboarding-enabled';

const messages = defineMessages({
  title: { id: 'Procurement.title', defaultMessage: 'Enterprise Onboarding' },
  flagDisabled: {
    id: 'Procurement.flagDisabled',
    defaultMessage: 'Enterprise onboarding is not available for your plan.',
  },
  step1Title: { id: 'Procurement.step1.title', defaultMessage: 'SSO Configuration' },
  step1Desc: {
    id: 'Procurement.step1.desc',
    defaultMessage:
      'Connect your identity provider. SAML 2.0 and OIDC are supported.',
  },
  step2Title: { id: 'Procurement.step2.title', defaultMessage: 'Data Residency' },
  step2Desc: {
    id: 'Procurement.step2.desc',
    defaultMessage: 'Choose the region where your platform data is stored.',
  },
  step3Title: { id: 'Procurement.step3.title', defaultMessage: 'Data Processing Agreement' },
  step3Desc: {
    id: 'Procurement.step3.desc',
    defaultMessage:
      'Review and acknowledge the Data Processing Agreement to complete onboarding.',
  },
  next: { id: 'Procurement.next', defaultMessage: 'Next' },
  back: { id: 'Procurement.back', defaultMessage: 'Back' },
  finish: { id: 'Procurement.finish', defaultMessage: 'Complete Onboarding' },
  complete: {
    id: 'Procurement.complete',
    defaultMessage: 'Onboarding complete. Your enterprise configuration is saved.',
  },
});

const RESIDENCY_OPTIONS: Array<{ value: DataResidency; label: string }> = [
  { value: 'eu-central-1', label: 'EU (Frankfurt)' },
  { value: 'us-east-1', label: 'US East (Virginia)' },
  { value: 'ap-southeast-1', label: 'APAC (Singapore)' },
];

const SSO_PROVIDER_OPTIONS = [
  { value: '', label: 'Select provider…' },
  { value: 'saml', label: 'SAML 2.0' },
  { value: 'oidc', label: 'OpenID Connect (OIDC)' },
];

const STEPS = ['SSO Configuration', 'Data Residency', 'DPA Acknowledgment'];

export default function ProcurementWizard() {
  const intl = useIntl();
  const enabled = useFeatureToggle(FEATURE_FLAG);
  const { config, loading, refetch } = useTenantConfig();
  const { execute, loading: saving } = useTenantConfigUpsert();

  const [step, setStep] = useState(config.onboardingStep ?? 0);
  const [ssoProvider, setSsoProvider] = useState(config.sso.provider);
  const [metadataUrl, setMetadataUrl] = useState(config.sso.metadataUrl);
  const [dataResidency, setDataResidency] = useState<DataResidency>(
    config.dataResidency
  );
  const [dpaAccepted, setDpaAccepted] = useState(config.dpaAccepted);

  if (loading) return <Text.Body>Loading…</Text.Body>;
  if (!enabled) {
    return (
      <Text.Body>
        <FormattedMessage {...messages.flagDisabled} />
      </Text.Body>
    );
  }

  if (step >= STEPS.length && config.dpaAccepted) {
    return (
      <Spacings.Stack scale="m">
        <Text.Headline as="h2">
          <FormattedMessage {...messages.title} />
        </Text.Headline>
        <Text.Body>
          <FormattedMessage {...messages.complete} />
        </Text.Body>
      </Spacings.Stack>
    );
  }

  const handleNext = async () => {
    await execute({
      sso: {
        provider: ssoProvider as 'saml' | 'oidc' | '',
        metadataUrl,
        configured: !!ssoProvider && !!metadataUrl,
      },
      dataResidency,
      dpaAccepted: step === 2 ? dpaAccepted : config.dpaAccepted,
      dpaAcceptedAt:
        step === 2 && dpaAccepted ? new Date().toISOString() : config.dpaAcceptedAt,
      onboardingStep: step + 1,
    });
    refetch();
    setStep((s: number) => s + 1);
  };

  return (
    <Spacings.Stack scale="l">
      <Text.Headline as="h2">
        <FormattedMessage {...messages.title} />
      </Text.Headline>

      {/* Step indicator */}
      <Spacings.Inline scale="m" alignItems="center">
        {STEPS.map((label, i) => (
          <Text.Body key={label} isBold={i === step} tone={i < step ? 'positive' : undefined}>
            {i < step ? `✓ ${label}` : `${i + 1}. ${label}`}
          </Text.Body>
        ))}
      </Spacings.Inline>

      {/* Step content */}
      {step === 0 && (
        <Spacings.Stack scale="m">
          <Text.Subheadline as="h4">
            <FormattedMessage {...messages.step1Title} />
          </Text.Subheadline>
          <Text.Body>
            <FormattedMessage {...messages.step1Desc} />
          </Text.Body>
          <SelectField
            title="SSO Provider"
            value={ssoProvider}
            options={SSO_PROVIDER_OPTIONS}
            onChange={(e) => setSsoProvider(e.target.value)}
            horizontalConstraint={8}
          />
          {ssoProvider && (
            <TextField
              title="Metadata URL / Discovery endpoint"
              value={metadataUrl}
              onChange={(e) => setMetadataUrl(e.target.value)}
              horizontalConstraint={13}
              hint="SAML: Federation Metadata XML URL. OIDC: .well-known/openid-configuration URL"
            />
          )}
        </Spacings.Stack>
      )}

      {step === 1 && (
        <Spacings.Stack scale="m">
          <Text.Subheadline as="h4">
            <FormattedMessage {...messages.step2Title} />
          </Text.Subheadline>
          <Text.Body>
            <FormattedMessage {...messages.step2Desc} />
          </Text.Body>
          <SelectField
            title="Data Residency Region"
            value={dataResidency}
            options={RESIDENCY_OPTIONS}
            onChange={(e) => setDataResidency(e.target.value as DataResidency)}
            horizontalConstraint={8}
          />
          <Text.Detail tone="warning">
            Data residency cannot be changed after onboarding is complete.
          </Text.Detail>
        </Spacings.Stack>
      )}

      {step === 2 && (
        <Spacings.Stack scale="m">
          <Text.Subheadline as="h4">
            <FormattedMessage {...messages.step3Title} />
          </Text.Subheadline>
          <Text.Body>
            <FormattedMessage {...messages.step3Desc} />
          </Text.Body>
          <div
            style={{
              border: '1px solid #ccc',
              borderRadius: 4,
              padding: 16,
              maxHeight: 200,
              overflowY: 'auto',
              backgroundColor: '#f9f9f9',
            }}
          >
            <Text.Body>
              By accepting, you confirm that the controller of personal data
              processed through the Next-Gen Frontend Platform agrees to the
              standard Data Processing Agreement. This agreement covers data
              sub-processing, security measures, retention policies, and GDPR
              Article 28 requirements. Full DPA available at /legal/dpa.
            </Text.Body>
          </div>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={dpaAccepted}
              onChange={(e) => setDpaAccepted(e.target.checked)}
            />
            <Text.Body>
              I acknowledge and accept the Data Processing Agreement on behalf of my organisation.
            </Text.Body>
          </label>
        </Spacings.Stack>
      )}

      {/* Navigation */}
      <Spacings.Inline scale="m">
        {step > 0 && (
          <FlatButton
            label={intl.formatMessage(messages.back)}
            onClick={() => setStep((s: number) => s - 1)}
          />
        )}
        <FlatButton
          label={
            step === STEPS.length - 1
              ? intl.formatMessage(messages.finish)
              : intl.formatMessage(messages.next)
          }
          onClick={handleNext}
          isDisabled={saving || (step === 2 && !dpaAccepted)}
        />
      </Spacings.Inline>
    </Spacings.Stack>
  );
}
