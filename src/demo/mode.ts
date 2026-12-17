import { useState } from 'react';
import { roles, type Role } from '../patterns/requests/domain';
import { readStored, writeStored } from './storage';

/**
 * Demo mode shows everything a visitor needs to explore: the role switcher,
 * demo notices, table-state controls, the guided start and "Switch to … to
 * try it" shortcuts. Live mode shows the app as a client would use it: the
 * role is locked to the one chosen, and every demo aid is gone.
 */
export type AppMode = 'demo' | 'live';

const modeKey = 'rrd-mode';
const roleKey = 'rrd-role';

/** The app mode, kept for the tab. */
export function useMode(): [AppMode, (mode: AppMode) => void] {
  const [mode, setMode] = useState<AppMode>(() => (readStored(modeKey) === 'live' ? 'live' : 'demo'));
  return [
    mode,
    (next) => {
      writeStored(modeKey, next);
      setMode(next);
    },
  ];
}

const isRole = (value: string | null): value is Role => roles.some((r) => r.id === value);

/** The role the demo is signed in as, kept for the tab. Starts as Requester. */
export function useRole(): [Role, (role: Role) => void] {
  const [role, setRole] = useState<Role>(() => {
    const saved = readStored(roleKey);
    return isRole(saved) ? saved : 'requester';
  });
  return [
    role,
    (next) => {
      writeStored(roleKey, next);
      setRole(next);
    },
  ];
}
