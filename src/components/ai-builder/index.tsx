import { useState } from 'react';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import FlatButton from '@commercetools-uikit/flat-button';
import MigrationWizard from './migration-wizard';
import CommerceIntelligenceDrawer from './commerce-intelligence-drawer';

type ActiveTool = 'home' | 'migration' | 'builder';

const AIBuilder = () => {
  const [activeTool, setActiveTool] = useState<ActiveTool>('home');
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <Spacings.Stack scale="l">
      <Spacings.Stack scale="xs">
        <Text.Headline as="h2">AI Site Builder</Text.Headline>
        <Text.Body tone="secondary">
          Use Commerce Intelligence to build, migrate, and optimise your storefront with AI
          assistance.
        </Text.Body>
      </Spacings.Stack>

      {activeTool === 'home' && (
        <Spacings.Inline scale="m">
          <div
            style={{
              border: '1px solid #e0e0e0',
              borderRadius: 8,
              padding: 20,
              cursor: 'pointer',
              minWidth: 200,
              backgroundColor: '#fff',
            }}
            onClick={() => setActiveTool('builder')}
          >
            <Spacings.Stack scale="s">
              <Text.Body isBold>🤖 Intent Builder</Text.Body>
              <Text.Detail>Describe what you want — AI generates the page structure</Text.Detail>
            </Spacings.Stack>
          </div>
          <div
            style={{
              border: '1px solid #e0e0e0',
              borderRadius: 8,
              padding: 20,
              cursor: 'pointer',
              minWidth: 200,
              backgroundColor: '#fff',
            }}
            onClick={() => setActiveTool('migration')}
          >
            <Spacings.Stack scale="s">
              <Text.Body isBold>📦 Migration Analyser</Text.Body>
              <Text.Detail>Import from Frontastic, Next.js, or legacy platforms</Text.Detail>
            </Spacings.Stack>
          </div>
        </Spacings.Inline>
      )}

      {activeTool === 'builder' && (
        <Spacings.Stack scale="m">
          <FlatButton label="← Back" onClick={() => setActiveTool('home')} />
          <FlatButton
            label="Open Commerce Intelligence Drawer"
            onClick={() => setDrawerOpen(true)}
            tone="primary"
          />
          <CommerceIntelligenceDrawer
            isOpen={drawerOpen}
            mode="create"
            onClose={() => setDrawerOpen(false)}
          />
        </Spacings.Stack>
      )}

      {activeTool === 'migration' && (
        <Spacings.Stack scale="m">
          <FlatButton label="← Back" onClick={() => setActiveTool('home')} />
          <MigrationWizard />
        </Spacings.Stack>
      )}
    </Spacings.Stack>
  );
};
AIBuilder.displayName = 'AIBuilder';

export default AIBuilder;
