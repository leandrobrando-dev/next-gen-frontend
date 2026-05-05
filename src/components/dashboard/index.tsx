import { useApplicationContext } from '@commercetools-frontend/application-shell-connectors';
import Text from '@commercetools-uikit/text';
import Spacings from '@commercetools-uikit/spacings';
import { useComponentSchemasFetcher } from '../../hooks/use-component-schemas';

type StatCardProps = { label: string; value: string | number; sublabel?: string };

function StatCard({ label, value, sublabel }: StatCardProps) {
  return (
    <div
      style={{
        border: '1px solid #e0e0e0',
        borderRadius: 8,
        padding: '20px 24px',
        minWidth: 180,
        backgroundColor: '#fff',
      }}
    >
      <Spacings.Stack scale="xs">
        <Text.Detail tone="secondary">{label}</Text.Detail>
        <Text.Headline as="h3">{value}</Text.Headline>
        {sublabel && <Text.Detail>{sublabel}</Text.Detail>}
      </Spacings.Stack>
    </div>
  );
}

const Dashboard = () => {
  const { projectKey } = useApplicationContext((ctx) => ({
    projectKey: ctx.project?.key ?? '',
  }));
  const { schemas, total } = useComponentSchemasFetcher();

  const published = schemas.filter((s: { publishedAt: string | null }) => !!s.publishedAt).length;
  const greenZone = schemas.filter((s: { zone: string }) => s.zone === 'GREEN').length;
  const redZone = schemas.filter((s: { zone: string }) => s.zone === 'RED').length;

  return (
    <Spacings.Stack scale="l">
      <Spacings.Stack scale="xs">
        <Text.Headline as="h1">Next-Gen Frontend Platform</Text.Headline>
        <Text.Body tone="secondary">Project: {projectKey}</Text.Body>
      </Spacings.Stack>

      <Spacings.Stack scale="s">
        <Text.Subheadline as="h4">Component Library</Text.Subheadline>
        <Spacings.Inline scale="m">
          <StatCard label="Total Components" value={total} />
          <StatCard label="Published" value={published} sublabel={`of ${total} schemas`} />
          <StatCard label="Green Zone" value={greenZone} sublabel="operator-editable" />
          <StatCard label="Red Zone" value={redZone} sublabel="developer-governed" />
        </Spacings.Inline>
      </Spacings.Stack>

      <Spacings.Stack scale="s">
        <Text.Subheadline as="h4">Behavioral Intelligence</Text.Subheadline>
        <Spacings.Inline scale="m">
          <StatCard label="Events (last 30d)" value="—" sublabel="Connect ClickHouse" />
          <StatCard label="Qualified Sessions" value="—" sublabel="2000 threshold for AI" />
          <StatCard label="Active Experiments" value="—" sublabel="Horizon 1 A/B tests" />
          <StatCard label="Free Experiments Used" value="—" sublabel="of 10 free" />
        </Spacings.Inline>
      </Spacings.Stack>

      <Spacings.Stack scale="s">
        <Text.Subheadline as="h4">Quick Navigation</Text.Subheadline>
        <Spacings.Inline scale="m">
          {[
            { label: 'Component Library', path: 'component-library' },
            { label: 'Team Roles', path: 'team-roles' },
            { label: 'Enterprise Onboarding', path: 'onboarding' },
            { label: 'Storefront Editor', path: 'storefront' },
          ].map(({ label, path }) => (
            <a
              key={path}
              href={`/${path}`}
              style={{
                padding: '8px 16px',
                border: '1px solid #0059a8',
                borderRadius: 4,
                color: '#0059a8',
                textDecoration: 'none',
                fontSize: 14,
              }}
            >
              {label}
            </a>
          ))}
        </Spacings.Inline>
      </Spacings.Stack>
    </Spacings.Stack>
  );
};
Dashboard.displayName = 'Dashboard';

export default Dashboard;
