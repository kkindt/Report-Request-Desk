// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastPairs, contrastRatio, resolveTheme } from './contrast';

const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');


describe('contrastRatio', () => {
  it('matches known reference values', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
  });
});

describe.each(['light', 'dark'] as const)('%s theme tokens', (theme) => {
  const tokens = resolveTheme(css, theme);

  it('defines the same roles as the other theme', () => {
    const other = resolveTheme(css, theme === 'light' ? 'dark' : 'light');
    expect(Object.keys(tokens).sort()).toEqual(Object.keys(other).sort());
  });

  it.each(contrastPairs)('$fg on $bg meets $min:1 ($use)', ({ fg, bg, min }) => {
    const ratio = contrastRatio(tokens[fg], tokens[bg]);
    expect(ratio, `${fg} ${tokens[fg]} on ${bg} ${tokens[bg]} is ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(min);
  });
});
