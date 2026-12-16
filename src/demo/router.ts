import { useEffect, useState } from 'react';

export type Route =
  | { name: 'list' }
  | { name: 'detail'; id: string }
  | { name: 'new'; from?: string }
  | { name: 'edit'; id: string }
  | { name: 'permissions' }
  | { name: 'help' }
  | { name: 'settings' };

export function parse(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/requests';
  const detail = path.match(/^\/requests\/([\w-]+)$/);
  if (detail) return { name: 'detail', id: detail[1] };
  const edit = path.match(/^\/requests\/([\w-]+)\/edit$/);
  if (edit) return { name: 'edit', id: edit[1] };
  if (path === '/new') return { name: 'new' };
  const copy = path.match(/^\/new\/from\/([\w-]+)$/);
  if (copy) return { name: 'new', from: copy[1] };
  if (path === '/permissions') return { name: 'permissions' };
  if (path === '/help') return { name: 'help' };
  if (path === '/settings') return { name: 'settings' };
  return { name: 'list' };
}

export function href(route: Route): string {
  switch (route.name) {
    case 'list':
      return '#/requests';
    case 'detail':
      return `#/requests/${route.id}`;
    case 'edit':
      return `#/requests/${route.id}/edit`;
    case 'new':
      return route.from ? `#/new/from/${route.from}` : '#/new';
    case 'permissions':
      return '#/permissions';
    case 'help':
      return '#/help';
    case 'settings':
      return '#/settings';
  }
}

/** Hash routing keeps the demo a static site with working back and forward buttons. */
export function useRoute(): [Route, (route: Route) => void] {
  const [route, setRoute] = useState(() => parse(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parse(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return [route, (next) => (window.location.hash = href(next))];
}
