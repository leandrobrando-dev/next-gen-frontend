// Make sure to import the helper functions from the `ssr` entry point.
import { entryPointUriPathToPermissionKeys } from '@commercetools-frontend/application-shell/ssr';

export const entryPointUriPath = 'nextgen-platform';

export const PERMISSIONS = entryPointUriPathToPermissionKeys(entryPointUriPath);

export const CUSTOM_OBJECT_CONTAINERS = {
  PLATFORM_ROLES: 'nextgen-platform-roles',
  TENANT_CONFIG: 'nextgen-platform-config',
  COMPONENT_SCHEMAS: 'component-schemas',
} as const;
