// @vitest-environment node
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Dependency direction is one way: tokens, then components, then patterns, then the demo. */
const src = fileURLToPath(new URL('.', import.meta.url));
const layers = ['tokens', 'lib', 'components', 'patterns', 'demo'] as const;
const rank: Record<string, number> = { tokens: 0, lib: 0, components: 1, patterns: 2, demo: 3 };

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

describe('dependency direction', () => {
  const all = layers.flatMap((layer) => files(join(src, layer)).map((file) => ({ layer, file })));

  it.each(all)('$file imports nothing from a later layer', ({ layer, file }) => {
    const imports = [...readFileSync(file, 'utf8').matchAll(/from '(\.[^']+)'/g)].map((m) => m[1]);
    for (const specifier of imports) {
      const target = relative(src, join(file, '..', specifier)).split(/[\\/]/)[0];
      if (!(target in rank)) continue;
      expect(rank[target], `${relative(src, file)} imports ${specifier}`).toBeLessThanOrEqual(rank[layer]);
    }
  });
});
