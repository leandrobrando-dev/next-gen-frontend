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

const ApplicationRoutes = () => {
  const match = useRouteMatch();

  return (
    <Switch>
      <Route path={`${match.path}/component-library`}>
        <AsyncComponentLibrary />
      </Route>
      <Route>
        <AsyncDashboard />
      </Route>
    </Switch>
  );
};
ApplicationRoutes.displayName = 'ApplicationRoutes';

export default ApplicationRoutes;
