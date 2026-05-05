import { useState } from 'react';
import {
  useIntl,
  defineMessages,
  FormattedMessage,
} from 'react-intl';
import Spacings from '@commercetools-uikit/spacings';
import Text from '@commercetools-uikit/text';
import DataTable from '@commercetools-uikit/data-table';
import FlatButton from '@commercetools-uikit/flat-button';
import TextField from '@commercetools-uikit/text-field';
import SelectField from '@commercetools-uikit/select-field';
import {
  useTeamRolesFetcher,
  useTeamRoleUpsert,
} from '../../hooks/use-team-roles';
import { Can } from '../../permissions/context';
import type { PlatformRole } from '../../permissions/ability';

const messages = defineMessages({
  title: { id: 'TeamRoles.title', defaultMessage: 'Team Role Assignments' },
  subtitle: {
    id: 'TeamRoles.subtitle',
    defaultMessage:
      'Assign platform roles to team members. Roles control access within the Next-Gen platform.',
  },
  colKey: { id: 'TeamRoles.col.key', defaultMessage: 'User ID / Email' },
  colName: { id: 'TeamRoles.col.name', defaultMessage: 'Display Name' },
  colRole: { id: 'TeamRoles.col.role', defaultMessage: 'Platform Role' },
  addTitle: { id: 'TeamRoles.add.title', defaultMessage: 'Assign or update role' },
  keyLabel: { id: 'TeamRoles.key.label', defaultMessage: 'User key (email or ID)' },
  nameLabel: { id: 'TeamRoles.name.label', defaultMessage: 'Display name (optional)' },
  roleLabel: { id: 'TeamRoles.role.label', defaultMessage: 'Platform role' },
  saveButton: { id: 'TeamRoles.save', defaultMessage: 'Save assignment' },
  noAccess: {
    id: 'TeamRoles.noAccess',
    defaultMessage: 'You need the Admin role to manage team role assignments.',
  },
});

const ROLE_OPTIONS: Array<{ value: PlatformRole; label: string }> = [
  { value: 'Admin', label: 'Admin — full platform access' },
  { value: 'Developer', label: 'Developer — schemas & workspaces' },
  { value: 'Operator', label: 'Operator — pages & content' },
  { value: 'Viewer', label: 'Viewer — read-only' },
];

const columns = [
  { key: 'key', label: 'User ID / Email' },
  { key: 'displayName', label: 'Display Name' },
  { key: 'role', label: 'Platform Role' },
];

export default function TeamRoles() {
  const intl = useIntl();

  const { entries, loading, refetch } = useTeamRolesFetcher();
  const { execute, loading: saving } = useTeamRoleUpsert();

  const [key, setKey] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<PlatformRole>('Viewer');

  const handleSave = async () => {
    if (!key.trim()) return;
    await execute(key.trim(), role, displayName.trim() || undefined);
    setKey('');
    setDisplayName('');
    setRole('Viewer');
    refetch();
  };

  const rows = entries.map((e) => ({
    id: e.id,
    key: e.key,
    displayName: e.value.displayName ?? '—',
    role: e.value.role,
  }));

  return (
    <Can I="manage" a="Tenant" passThrough>
      {(allowed) =>
        !allowed ? (
          <Spacings.Stack scale="m">
            <Text.Body>
              <FormattedMessage {...messages.noAccess} />
            </Text.Body>
          </Spacings.Stack>
        ) : (
          <Spacings.Stack scale="l">
            <Spacings.Stack scale="s">
              <Text.Headline as="h2">
                <FormattedMessage {...messages.title} />
              </Text.Headline>
              <Text.Body>
                <FormattedMessage {...messages.subtitle} />
              </Text.Body>
            </Spacings.Stack>

            {loading ? (
              <Text.Body>Loading…</Text.Body>
            ) : (
              <DataTable
                columns={columns}
                rows={rows}
                itemRenderer={(row, { key: col }) => {
                  if (col === 'key') return row.key;
                  if (col === 'displayName') return row.displayName;
                  if (col === 'role') return row.role;
                  return null;
                }}
              />
            )}

            <Spacings.Stack scale="m">
              <Text.Subheadline as="h4">
                <FormattedMessage {...messages.addTitle} />
              </Text.Subheadline>
              <TextField
                title={intl.formatMessage(messages.keyLabel)}
                value={key}
                onChange={(e) => setKey(e.target.value)}
                horizontalConstraint={8}
              />
              <TextField
                title={intl.formatMessage(messages.nameLabel)}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                horizontalConstraint={8}
              />
              <SelectField
                title={intl.formatMessage(messages.roleLabel)}
                value={role}
                options={ROLE_OPTIONS}
                onChange={(e) => setRole(e.target.value as PlatformRole)}
                horizontalConstraint={8}
              />
              <FlatButton
                label={intl.formatMessage(messages.saveButton)}
                onClick={handleSave}
                isDisabled={!key.trim() || saving}
              />
            </Spacings.Stack>
          </Spacings.Stack>
        )
      }
    </Can>
  );
}
