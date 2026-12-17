/**
 * Small wrappers around Web Storage for the demo's remembered choices.
 * Storage can be unavailable (private mode, blocked cookies), so every call
 * fails quietly: reads fall back, and a write that fails still leaves the
 * choice in place until the tab reloads.
 *
 * Keys in use: rrd-role, rrd-mode, rrd-guide-dismissed and rrd-requests-v1
 * in sessionStorage (one tab), rrd-theme in localStorage (every visit).
 */
type Area = 'session' | 'local';

const storeFor = (area: Area): Storage => (area === 'local' ? localStorage : sessionStorage);

export function readStored(key: string, area: Area = 'session'): string | null {
  try {
    return storeFor(area).getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: string, area: Area = 'session'): void {
  try {
    storeFor(area).setItem(key, value);
  } catch {
    // Ignore: the demo still works without storage.
  }
}
