import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { ApprovalFlow } from '../ApprovalFlow/ApprovalFlow';
import { RequestTable } from '../TableStates/RequestTable';
import { roleInfo, roles, visibleRequests, type Role } from '../requests/domain';
import { sampleRequests } from '../requests/sampleRequests';
import { PermissionMatrix } from './PermissionMatrix';
import { RoleSwitcher } from './RoleSwitcher';

const meta = preview.meta({
  title: 'Patterns/Permission-aware screens',
  component: PermissionMatrix,
});

export const WhoCanDoWhat = meta.story({ name: 'Who can do what' });

const awaiting = sampleRequests.find((r) => r.status === 'awaiting_approval')!;

export const SameRequestFourRoles = meta.story({
  name: 'Same request, four roles',
  render: () => (
    <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(20rem, 1fr))' }}>
      {roles.map((role) => {
        const actor = { role: role.id, name: role.id === 'requester' ? awaiting.requester : role.person };
        const visible = visibleRequests(actor, [awaiting])[0];
        return (
          <section key={role.id} aria-labelledby={`as-${role.id}`}>
            <h2 id={`as-${role.id}`} style={{ fontSize: '1.125rem' }}>As {role.label}</h2>
            {visible ? (
              <ApprovalFlow request={visible} actor={actor} onAction={() => {}} title={`Approval, as ${role.label}`} />
            ) : (
              <p>Removed: {role.label}s can’t see requests that are not approved.</p>
            )}
          </section>
        );
      })}
    </div>
  ),
});

function SwitchRoles() {
  const [role, setRole] = useState<Role>('viewer');
  const actor = { role, name: roleInfo(role).person };
  const rows = visibleRequests(actor, sampleRequests);
  return (
    <>
      <RoleSwitcher role={role} onChange={setRole} />
      <p>{roleInfo(role).summary} This role sees {rows.length} of {sampleRequests.length} requests.</p>
      <RequestTable requests={rows} caption={`Requests visible to ${roleInfo(role).label}`} noAccess={rows.length === 0} pageSize={5} />
    </>
  );
}

export const TableByRole = meta.story({ name: 'Table data by role', render: () => <SwitchRoles /> });
