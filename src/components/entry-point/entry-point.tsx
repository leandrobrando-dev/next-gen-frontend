import { lazy } from 'react';
import {
  ApplicationShell,
  setupGlobalErrorListener,
} from '@commercetools-frontend/application-shell';
import type { ApplicationWindow } from '@commercetools-frontend/constants';
import loadMessages from '../../load-messages';
import { AbilityProvider } from '../../permissions/context';
import { initSentry, Sentry } from '../../lib/sentry';

declare let window: ApplicationWindow;

initSentry();

const AsyncApplicationRoutes = lazy(
  () => import('../../routes' /* webpackChunkName: "routes" */)
);

setupGlobalErrorListener();

const EntryPoint = () => (
  <Sentry.ErrorBoundary fallback={<div>An unexpected error occurred.</div>}>
    <ApplicationShell
      enableReactStrictMode
      environment={window.app}
      applicationMessages={loadMessages}
    >
      <AbilityProvider>
        <AsyncApplicationRoutes />
      </AbilityProvider>
    </ApplicationShell>
  </Sentry.ErrorBoundary>
);
EntryPoint.displayName = 'EntryPoint';

export default EntryPoint;
