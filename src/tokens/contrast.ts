/** WCAG 2.x relative luminance and contrast ratio for #rrggbb colors. */
export function relativeLuminance(hex: string): number {
  const value = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(value)) throw new Error(`Expected #rrggbb, got ${hex}`);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const channel = parseInt(value.slice(i, i + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Reads tokens.css text and returns the resolved role values for one theme.
 * Raw values live in the first `:root {}` block; role blocks are selected by
 * their data-theme attribute.
 */
export function resolveTheme(css: string, theme: 'light' | 'dark'): Record<string, string> {
  const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    selector: m[1].replace(/\/\*[\s\S]*?\*\//g, '').trim(),
    body: m[2],
  }));
  const declarations = (body: string) =>
    Object.fromEntries(
      [...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]),
    );
  const raw: Record<string, string> = {};
  for (const block of blocks) {
    if (block.selector === ':root') Object.assign(raw, declarations(block.body));
  }
  const roleBlock = blocks.find((b) => b.selector.includes(`[data-theme="${theme}"]`));
  if (!roleBlock) throw new Error(`No role block for ${theme}`);
  const roles = declarations(roleBlock.body);
  const resolve = (value: string): string => {
    const ref = value.match(/^var\((--[\w-]+)\)$/);
    if (!ref) return value;
    const next = raw[ref[1]] ?? roles[ref[1]];
    if (!next) throw new Error(`Unresolved token ${ref[1]}`);
    return resolve(next);
  };
  return Object.fromEntries(Object.entries(roles).map(([k, v]) => [k, resolve(v)]));
}

/** Every pair the components actually draw, with the ratio it must meet. */
export const contrastPairs: Array<{ fg: string; bg: string; min: number; use: string }> = [
  // Text, 4.5:1 (WCAG 1.4.3)
  ...['--page', '--surface', '--surface-sunken', '--surface-neutral', '--surface-selected'].flatMap((bg) => [
    { fg: '--text', bg, min: 4.5, use: 'Body text' },
    { fg: '--text-muted', bg, min: 4.5, use: 'Hints and secondary text' },
    { fg: '--accent', bg, min: 4.5, use: 'Links and quiet buttons' },
  ]),
  { fg: '--on-accent', bg: '--accent', min: 4.5, use: 'Primary button label' },
  { fg: '--on-accent', bg: '--accent-hover', min: 4.5, use: 'Primary button label, hover' },
  { fg: '--surface', bg: '--danger', min: 4.5, use: 'Danger button label' },
  ...(['danger', 'success', 'warning', 'info'] as const).flatMap((tone) => [
    { fg: `--${tone}`, bg: '--surface', min: 4.5, use: `${tone} text on panels` },
    { fg: `--${tone}`, bg: `--${tone}-surface`, min: 4.5, use: `${tone} badge and alert text` },
    { fg: '--text', bg: `--${tone}-surface`, min: 4.5, use: `${tone} alert body text` },
  ]),
  // UI boundaries and focus, 3:1 (WCAG 1.4.11)
  ...['--page', '--surface', '--surface-sunken'].flatMap((bg) => [
    { fg: '--border-strong', bg, min: 3, use: 'Input and control borders' },
    { fg: '--focus-ring', bg, min: 3, use: 'Focus ring' },
    { fg: '--accent', bg, min: 3, use: 'Selected and checked indicators' },
  ]),
  { fg: '--danger', bg: '--surface', min: 3, use: 'Invalid field border' },
];
