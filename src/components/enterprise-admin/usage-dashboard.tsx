import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';

type UsageMetrics = {
  pagesPublished: number;
  componentsTotal: number;
  experimentsUsed: number;
  experimentsLimit: number;
  storageUsedMb: number;
  apiCallsThisMonth: number;
  lastUpdatedAt: string;
};

type Props = {
  metrics: UsageMetrics;
};

function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = Math.min((value / max) * 100, 100);
  const color = pct >= 90 ? '#dc3545' : pct >= 70 ? '#ffc107' : '#28a745';
  return (
    <div>
      <Spacings.Inline justifyContent="space-between">
        <Text.Detail>{label}</Text.Detail>
        <Text.Detail>
          {value} / {max}
        </Text.Detail>
      </Spacings.Inline>
      <div
        style={{
          height: 6,
          borderRadius: 3,
          backgroundColor: '#e0e0e0',
          marginTop: 4,
          overflow: 'hidden',
        }}
      >
        <div
          style={{ width: `${pct}%`, height: '100%', backgroundColor: color, borderRadius: 3 }}
        />
      </div>
    </div>
  );
}

export default function UsageDashboard({ metrics }: Props) {
  return (
    <Spacings.Stack scale="l">
      <Text.Subheadline as="h4">Platform Usage</Text.Subheadline>
      <Text.Detail tone="secondary">
        Last updated: {new Date(metrics.lastUpdatedAt).toLocaleString()}
      </Text.Detail>

      <Spacings.Stack scale="m">
        <Meter
          label="Free experiments used"
          value={metrics.experimentsUsed}
          max={metrics.experimentsLimit}
        />
        <Meter label="Pages published" value={metrics.pagesPublished} max={100} />
        <Meter label="API calls this month" value={metrics.apiCallsThisMonth} max={1000000} />
      </Spacings.Stack>

      <Spacings.Inline scale="l">
        <Spacings.Stack scale="xs">
          <Text.Detail tone="secondary">Components</Text.Detail>
          <Text.Headline as="h3">{metrics.componentsTotal}</Text.Headline>
        </Spacings.Stack>
        <Spacings.Stack scale="xs">
          <Text.Detail tone="secondary">Storage</Text.Detail>
          <Text.Headline as="h3">{metrics.storageUsedMb} MB</Text.Headline>
        </Spacings.Stack>
      </Spacings.Inline>
    </Spacings.Stack>
  );
}
