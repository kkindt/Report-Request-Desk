import { PermissionMatrix } from '../../patterns/PermissionScreens/PermissionMatrix';
import { roleInfo, roles, type Role } from '../../patterns/requests/domain';
import { PageTitle } from '../page';

/** All four roles in demo mode; only the signed-in role in live mode. */
export function PermissionsScreen({ onlyRole }: { onlyRole?: Role }) {
  const shown = onlyRole ? [roleInfo(onlyRole)] : roles;
  return (
    <>
      <PageTitle>{onlyRole ? 'What you can do' : 'Who can do what'}</PageTitle>
      <p className="page-lede">
        {onlyRole
          ? 'The actions your role can take, and the ones you will see locked with a reason.'
          : 'This table is generated from the same policy the screens use. “Hidden” means the action or data is removed for that role.'}{' '}
        “Shown with reason” means the button stays on screen, marked unavailable, with a sentence saying why.
      </p>
      <div className="panel">
        <PermissionMatrix onlyRole={onlyRole} />
      </div>
      <h2 className="section-title">{onlyRole ? 'Your role' : 'The four roles'}</h2>
      <ul className="role-list">
        {shown.map((role) => (
          <li key={role.id} className="panel">
            <h3>{role.label}</h3>
            <p>{role.summary}</p>
            {!onlyRole && <p className="muted">Demo person: {role.person}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}
