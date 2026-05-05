import { lazy } from 'react';
import { Switch, Route, useRouteMatch } from 'react-router-dom';

const AsyncDashboard = lazy(
  () => import('./components/dashboard' /* webpackChunkName: "dashboard" */)
);
const AsyncComponentLibrary = lazy(
  () =>
    import(
      './components/component-library' /* webpackChunkName: "component-library" */
    )
);
const AsyncTeamRoles = lazy(
  () => import('./components/team-roles' /* webpackChunkName: "team-roles" */)
);
const AsyncProcurementWizard = lazy(
  () =>
    import(
      './components/procurement-wizard' /* webpackChunkName: "procurement-wizard" */
    )
);
const AsyncStorefrontEditor = lazy(
  () =>
    import(
      './components/storefront-editor' /* webpackChunkName: "storefront-editor" */
    )
);
const AsyncAIBuilder = lazy(
  () => import('./components/ai-builder' /* webpackChunkName: "ai-builder" */)
);
const AsyncEnterpriseAdmin = lazy(
  () =>
    import(
      './components/enterprise-admin' /* webpackChunkName: "enterprise-admin" */
    )
);
const AsyncExperienceEngine = lazy(
  () =>
    import(
      './components/experience-engine' /* webpackChunkName: "experience-engine" */
    )
);

const ApplicationRoutes = () => {
  const match = useRouteMatch();

  return (
    <Switch>
      <Route path={`${match.path}/component-library`}>
        <AsyncComponentLibrary />
      </Route>
      <Route path={`${match.path}/team-roles`}>
        <AsyncTeamRoles />
      </Route>
      <Route path={`${match.path}/onboarding`}>
        <AsyncProcurementWizard />
      </Route>
      <Route path={`${match.path}/storefront`}>
        <AsyncStorefrontEditor />
      </Route>
      <Route path={`${match.path}/ai-builder`}>
        <AsyncAIBuilder />
      </Route>
      <Route path={`${match.path}/enterprise`}>
        <AsyncEnterpriseAdmin />
      </Route>
      <Route path={`${match.path}/optimize`}>
        <AsyncExperienceEngine />
      </Route>
      <Route>
        <AsyncDashboard />
      </Route>
    </Switch>
  );
};
ApplicationRoutes.displayName = 'ApplicationRoutes';

export default ApplicationRoutes;
