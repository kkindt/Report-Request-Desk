import { Select } from '../../components/Select/Select';
import { roles, type Role } from '../requests/domain';

export interface RoleSwitcherProps {
  role: Role;
  onChange: (role: Role) => void;
  id?: string;
}

/**
 * Stands in for sign-in in the demo. Changing role reshapes the data and
 * the actions on the page. The demo has no login, so WCAG 3.3.8 does not
 * apply (see docs/accessibility-statement.md).
 */
export function RoleSwitcher({ role, onChange, id = 'role-switcher' }: RoleSwitcherProps) {
  return (
    <Select
      id={id}
      className="ui-role-switcher"
      label="View as"
      options={roles.map((r) => ({ value: r.id, label: r.label }))}
      value={role}
      onChange={(event) => onChange(event.target.value as Role)}
    />
  );
}
