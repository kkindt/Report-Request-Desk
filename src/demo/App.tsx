import { useEffect, useRef } from 'react';
import { useToast } from '../components/Toast/Toast';
import { announce } from '../lib/announce';
import { roleInfo, type Actor, type Role } from '../patterns/requests/domain';
import { useMode, useRole, type AppMode } from './mode';
import { focusPageTitle } from './page';
import { href, useRoute, type Route } from './router';
import { useRequests } from './store';
import { HelpScreen } from './screens/HelpScreen';
import { PermissionsScreen } from './screens/PermissionsScreen';
import { RequestDetail } from './screens/RequestDetail';
import { RequestEditor } from './screens/RequestEditor';
import { RequestList } from './screens/RequestList';
import { SettingsScreen } from './screens/SettingsScreen';
import './App.css';

const titles: Record<Route['name'], string> = {
  list: 'Requests',
  detail: 'Request',
  new: 'New request',
  edit: 'Edit request',
  permissions: 'Who can do what',
  help: 'Help',
  settings: 'Settings',
};

export function App() {
  const [route, navigate] = useRoute();
  const [requests, dispatch] = useRequests();
  const [role, setRole] = useRole();
  const actor: Actor = { role, name: roleInfo(role).person };
  const toast = useToast();
  const [mode, setMode] = useMode();
  const live = mode === 'live';
  const firstRoute = useRef(true);

  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false;
      return;
    }
    // After a route change, start reading and tabbing from the new page's heading.
    focusPageTitle();
    // Runs on each route change by design; the route itself is not read here.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [route]);

  const pageName = live && route.name === 'permissions' ? 'What you can do' : titles[route.name];
  const documentTitle = `${pageName} · Report Request Desk${live ? '' : ' (demo)'}`;
  useEffect(() => {
    document.title = documentTitle;
  }, [documentTitle]);

  function changeMode(next: AppMode) {
    setMode(next);
    announce(
      next === 'live'
        ? `Live mode is on. You are locked to the ${roleInfo(role).label} role, and demo controls are hidden.`
        : 'Demo mode is on. You can switch roles again.',
    );
  }

  function changeRole(next: Role) {
    setRole(next);
    announce(`Now viewing as ${roleInfo(next).label}. The page has updated for this role.`);
  }

  // Demo shortcut from an unavailable action. The button that was pressed may
  // disappear for the new role, so focus moves to the page heading.
  function tryAs(next: Role) {
    changeRole(next);
    requestAnimationFrame(focusPageTitle);
  }
  // Live mode has no role shortcuts: screens leave them out when this is undefined.
  const onTryAs = live ? undefined : tryAs;

  const navLinks: Array<{ route: Route; label: string }> = [
    { route: { name: 'list' }, label: 'Requests' },
    { route: { name: 'permissions' }, label: live ? 'What you can do' : 'Who can do what' },
  ];
  // Help stays last, so it sits in the same place on every screen (WCAG 3.2.6).
  const toolLinks: Array<{ route: Route; label: string }> = [
    { route: { name: 'settings' }, label: 'Settings' },
    { route: { name: 'help' }, label: 'Help' },
  ];
  // Screens under the request list keep "Requests" marked as the current section.
  const section = route.name === 'detail' || route.name === 'edit' || route.name === 'new' ? 'list' : route.name;
  const currentIf = (name: Route['name']) => (section === name ? 'page' : undefined);

  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <header className="app-header">
        <div className="app-header__inner">
          <a className="app-brand" href={href({ name: 'list' })}>
            <span className="app-brand__mark" aria-hidden="true" />
            Report Request Desk
          </a>
          <nav className="app-nav" aria-label="Main">
            <ul>
              {navLinks.map((link) => (
                <li key={link.route.name}>
                  <a href={href(link.route)} aria-current={currentIf(link.route.name)}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="app-header__tools">
            {toolLinks.map((link) => (
              <a key={link.route.name} className="app-help" href={href(link.route)} aria-current={currentIf(link.route.name)}>
                {link.label}
              </a>
            ))}
          </div>
        </div>
        <p className="app-notice">
          {live ? (
            <>Signed in as <strong>{actor.name}</strong>, {roleInfo(role).label}.</>
          ) : (
            <>
              Demo only. Every name, branch and number here is invented. You are signed in as <strong>{actor.name}</strong>,{' '}
              {roleInfo(role).label}. <a href={href({ name: 'settings' })}>Change role</a>
            </>
          )}
        </p>
      </header>

      <main id="main" className="app-main" tabIndex={-1}>
        {route.name === 'list' && (
          <RequestList requests={requests} actor={actor} onOpen={(id) => navigate({ name: 'detail', id })} onCreate={() => navigate({ name: 'new' })} onTryAs={onTryAs} demo={!live} />
        )}
        {route.name === 'detail' && (
          <RequestDetail
            request={requests.find((r) => r.id === route.id)}
            actor={actor}
            onEdit={(id) => navigate({ name: 'edit', id })}
            onCopy={(id) => navigate({ name: 'new', from: id })}
            onTryAs={onTryAs}
            onAction={(id, action, note, doneText) => {
              dispatch({ type: 'workflow', id, action, actor, note });
              toast.show(doneText);
            }}
          />
        )}
        {(route.name === 'new' || route.name === 'edit') && (
          <RequestEditor
            key={route.name === 'edit' ? route.id : `new-${route.from ?? ''}`}
            request={route.name === 'edit' ? requests.find((r) => r.id === route.id) : undefined}
            copyFrom={route.name === 'new' && route.from ? requests.find((r) => r.id === route.from) : undefined}
            actor={actor}
            onDone={(values, submit) => {
              if (route.name === 'edit') {
                dispatch({ type: 'update', id: route.id, values, actor, submit });
                navigate({ name: 'detail', id: route.id });
              } else {
                dispatch({ type: 'create', values, actor, submit, from: route.from });
                navigate({ name: 'list' });
              }
              toast.show(submit ? 'Request submitted' : 'Draft saved');
            }}
            onCancel={() => window.history.back()}
          />
        )}
        {route.name === 'permissions' && <PermissionsScreen onlyRole={live ? role : undefined} />}
        {route.name === 'settings' && (
          <SettingsScreen role={role} onRoleChange={changeRole} mode={mode} onModeChange={changeMode} />
        )}
        {route.name === 'help' && (
          <HelpScreen
            mode={mode}
            onReset={() => {
              dispatch({ type: 'reset' });
              toast.show('Demo data reset');
            }}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>
          Built to WCAG 2.2 AA and checked as listed in the accessibility statement. Not yet tested with assistive technology.
          {!live && (
            <>
              {' '}
              <a href="storybook/">Component library (Storybook)</a>.{' '}
              <a href="https://github.com/kkindt/Report-Request-Desk">Source code on GitHub</a>.
            </>
          )}
        </p>
      </footer>
    </>
  );
}
