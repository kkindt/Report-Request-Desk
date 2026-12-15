import { PermissionMatrix } from '../../patterns/PermissionScreens/PermissionMatrix';
import { roles } from '../../patterns/requests/domain';

export function PermissionsScreen() {
  return (
    <>
      <h1 id="page-title" tabIndex={-1}>Who can do what</h1>
      <p className="page-lede">
        This table is generated from the same policy the screens use. “Hidden” means the action or data is removed for that
        role. “Shown with reason” means the button stays on screen, marked unavailable, with a sentence saying why.
      </p>
      <div className="panel">
        <PermissionMatrix />
      </div>
      <h2 className="section-title">The four roles</h2>
      <ul className="role-list">
        {roles.map((role) => (
          <li key={role.id} className="panel">
            <h3>{role.label}</h3>
            <p>{role.summary}</p>
            <p className="muted">Demo person: {role.person}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
