import { useState } from 'react';

function currentTheme(): 'light' | 'dark' {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

/** A toggle button with aria-pressed. The label stays the same so its meaning never flips. */
export function ThemeToggle() {
  const [theme, setTheme] = useState(currentTheme);

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('rrd-theme', next);
    } catch {
      // The choice still applies for this visit.
    }
    setTheme(next);
  }

  return (
    <button type="button" className="app-theme-toggle" aria-pressed={theme === 'dark'} onClick={toggle}>
      <span className="app-theme-toggle__track" aria-hidden="true">
        <span className="app-theme-toggle__thumb" />
      </span>
      Dark theme
    </button>
  );
}
