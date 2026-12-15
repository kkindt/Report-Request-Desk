// Runs axe-core on every story in the built Storybook, in light and dark.
// Usage: npm run build-storybook && npm run a11y
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { launch } from './browser.mjs';
import { serve } from './serve.mjs';

const require = createRequire(import.meta.url);
const axeSource = await readFile(require.resolve('axe-core/axe.min.js'), 'utf8');
const root = process.argv[2] ?? 'storybook-static';
const port = 6107;

const index = JSON.parse(await readFile(`${root}/index.json`, 'utf8'));
const stories = Object.values(index.entries).filter((e) => e.type === 'story');

const server = await serve(root, port);
const browser = await launch();
const page = await browser.newPage();
const failures = [];
let checked = 0;

for (const theme of ['light', 'dark']) {
  for (const story of stories) {
    await page.goto(`http://localhost:${port}/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme}`);
    await page.waitForSelector('#storybook-root > *, #storybook-docs > *', { timeout: 10000 }).catch(() => {});
    await page.waitForFunction((t) => document.documentElement.getAttribute('data-theme') === t, theme, { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(150);
    await page.addScriptTag({ content: axeSource });
    const result = await page.evaluate(async () => {
      // @ts-ignore axe is injected above
      return window.axe.run(document.querySelector('#storybook-root'), {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
        // Stories render a fragment of a page, so page-level rules do not apply.
        rules: { region: { enabled: false }, 'landmark-one-main': { enabled: false }, 'page-has-heading-one': { enabled: false } },
      });
    });
    checked++;
    for (const v of result.violations) {
      failures.push(`${theme}  ${story.id}  ${v.id}: ${v.help}\n      ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join('\n      ')}`);
    }
  }
}

await browser.close();
server.close();

console.log(`Checked ${stories.length} stories x 2 themes = ${checked} runs.`);
if (failures.length) {
  console.log(`${failures.length} violations:\n${failures.join('\n')}`);
  process.exit(1);
}
console.log('No axe violations.');
