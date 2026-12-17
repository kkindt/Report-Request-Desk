import { RoleSwitcher } from '../../patterns/PermissionScreens/RoleSwitcher';
import { roleInfo, type Role } from '../../patterns/requests/domain';
import type { AppMode } from '../mode';
import { PageTitle } from '../page';
import { ThemeToggle } from '../ThemeToggle';
import { ToggleSwitch } from '../ToggleSwitch';

interface Props {
  role: Role;
  onRoleChange: (role: Role) => void;
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

/**
 * Settings: the signed-in role, the theme and live mode. Moved out of the
 * header so the header holds only navigation, and so later settings have a
 * home.
 */
export function SettingsScreen({ role, onRoleChange, mode, onModeChange }: Props) {
  const live = mode === 'live';
  return (
    <>
      <PageTitle>Settings</PageTitle>
      <div className="panel prose settings">
        <section aria-labelledby="settings-role">
          <h2 id="settings-role">Role</h2>
          {live ? (
            <p>
              You are signed in as <strong>{roleInfo(role).label}</strong>. {roleInfo(role).summary} The role is locked while live
              mode is on.
            </p>
          ) : (
            <>
              <p>
                There is no sign-in in the demo. Choosing a role here stands in for signing in, and reshapes the data and the
                actions on every screen.
              </p>
              <RoleSwitcher role={role} onChange={onRoleChange} />
            </>
          )}
        </section>

        <section aria-labelledby="settings-appearance">
          <h2 id="settings-appearance">Appearance</h2>
          <p>Your choice is kept in this browser.</p>
          <ThemeToggle />
        </section>

        <section aria-labelledby="mode-title">
          <h2 id="mode-title">Live mode</h2>
          <p id="mode-desc">
            {live
              ? `Live mode is on. You are locked to the ${roleInfo(role).label} role, and the demo controls are hidden. Turn it off to switch roles again.`
              : `Live mode shows the app as a client would use it: the role is locked to the one you have now (${roleInfo(role).label}), and demo notices, the guided start and demo controls are hidden. You can turn it off here at any time.`}
          </p>
          <ToggleSwitch on={live} label="Live mode" aria-describedby="mode-desc" onClick={() => onModeChange(live ? 'demo' : 'live')} />
        </section>
      </div>
    </>
  );
}
