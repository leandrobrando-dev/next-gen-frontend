import { createContext, useContext, useMemo } from 'react';
import { createContextualCan } from '@casl/react';
import { useApplicationContext } from '@commercetools-frontend/application-shell-connectors';
import { buildAbility, roleFromScopes, type AppAbility } from './ability';

const AbilityContext = createContext<AppAbility>(buildAbility('Viewer'));

export const Can = createContextualCan(AbilityContext.Consumer);

export function AbilityProvider({ children }: { children: React.ReactNode }) {
  const { permissions } = useApplicationContext((ctx) => ({
    permissions: ctx.permissions,
  }));

  const ability = useMemo(() => {
    const scopes = Object.keys(permissions ?? {}).filter(
      (k) => (permissions as Record<string, boolean>)[k]
    );
    const role = roleFromScopes(scopes);
    return buildAbility(role);
  }, [permissions]);

  return (
    <AbilityContext.Provider value={ability}>{children}</AbilityContext.Provider>
  );
}

export function useAbility(): AppAbility {
  return useContext(AbilityContext);
}
