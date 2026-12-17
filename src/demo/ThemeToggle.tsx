import { useState } from 'react';
import { writeStored } from './storage';
import { ToggleSwitch } from './ToggleSwitch';

function currentTheme(): 'light' | 'dark' {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

/** Switches between the light and dark themes, and remembers the choice in this browser. */
export function ThemeToggle() {
  const [theme, setTheme] = useState(currentTheme);

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    writeStored('rrd-theme', next, 'local');
    setTheme(next);
  }

  return <ToggleSwitch on={theme === 'dark'} label="Dark theme" onClick={toggle} />;
}
