import { AbilityBuilder, createMongoAbility, type MongoAbility } from '@casl/ability';

export type AppSubjects =
  | 'ComponentLibrary'
  | 'ComponentSchema'
  | 'Page'
  | 'Workspace'
  | 'BehavioralEvent'
  | 'Tenant'
  | 'all';

export type AppActions = 'manage' | 'create' | 'read' | 'update' | 'delete';

export type AppAbility = MongoAbility<[AppActions, AppSubjects]>;

export type PlatformRole = 'Admin' | 'Developer' | 'Operator' | 'Viewer';

export function buildAbility(role: PlatformRole): AppAbility {
  const { can, cannot, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

  switch (role) {
    case 'Admin':
      can('manage', 'all');
      break;

    case 'Developer':
      can('manage', 'ComponentSchema');
      can('manage', 'ComponentLibrary');
      can('manage', 'Workspace');
      can('read', 'BehavioralEvent');
      can('read', 'Tenant');
      cannot('delete', 'Tenant');
      break;

    case 'Operator':
      can('read', 'ComponentSchema');
      can('read', 'ComponentLibrary');
      can('create', 'Page');
      can('update', 'Page');
      can('read', 'BehavioralEvent');
      cannot('delete', 'Page');
      break;

    case 'Viewer':
      can('read', 'ComponentSchema');
      can('read', 'ComponentLibrary');
      can('read', 'Page');
      break;
  }

  return build();
}

export function roleFromScopes(scopes: string[]): PlatformRole {
  if (scopes.includes('manage_nextgen_platform')) return 'Admin';
  if (scopes.includes('manage_products')) return 'Developer';
  if (scopes.includes('view_products')) return 'Operator';
  return 'Viewer';
}
