import { useState } from 'react';

/**
 * Demo mode shows everything a visitor needs to explore: the role switcher,
 * demo notices, table-state controls, the guided start and "Switch to … to
 * try it" shortcuts. Live mode shows the app as a client would use it: the
 * role is locked to the one chosen, and every demo aid is gone.
 */
export type AppMode = 'demo' | 'live';

const storageKey = 'rrd-mode';

function load(): AppMode {
  try {
    return sessionStorage.getItem(storageKey) === 'live' ? 'live' : 'demo';
  } catch {
    return 'demo';
  }
}

export function useMode(): [AppMode, (mode: AppMode) => void] {
  const [mode, setMode] = useState<AppMode>(load);
  return [
    mode,
    (next) => {
      try {
        sessionStorage.setItem(storageKey, next);
      } catch {
        // The choice still applies until the tab is reloaded.
      }
      setMode(next);
    },
  ];
}
