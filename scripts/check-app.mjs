// Browser checks for the built demo app (run `npm run build` first).
// Takes screenshots in light, dark, 390px, 400% zoom, forced colors and
// with WCAG 1.4.12 text spacing, and checks reflow, target sizes, focus not
// obscured, and the full four-role flow with no console errors.
// Usage: npm run check:app            (writes screenshots/ and prints a report)
import { mkdir } from 'node:fs/promises';
import { launch } from './browser.mjs';
import { serve } from './serve.mjs';

const port = 4317;
const base = `http://localhost:${port}/`;
const out = 'screenshots';
await mkdir(out, { recursive: true });

const server = await serve('dist', port);
const browser = await launch();
const problems = [];
const notes = [];

async function page(options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, ...options });
  const p = await context.newPage();
  p.on('console', (m) => m.type() === 'error' && problems.push(`console error: ${m.text()}`));
  p.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  return p;
}

async function open(p, hash, { role = 'requester', theme = 'light' } = {}) {
  await p.goto(base);
  await p.evaluate(([r, t]) => {
    sessionStorage.clear();
    sessionStorage.setItem('rrd-role', r);
    localStorage.setItem('rrd-theme', t);
  }, [role, theme]);
  await p.goto(`${base}#${hash}`);
  await p.reload();
  await p.waitForSelector('#page-title');
}

const screens = [
  { name: 'list', hash: '/requests', role: 'admin' },
  { name: 'detail', hash: '/requests/REQ-103', role: 'reviewer' },
  { name: 'form', hash: '/new', role: 'requester' },
  { name: 'permissions', hash: '/permissions', role: 'viewer' },
];

// 1. Screenshots in each mode
const modes = [
  { mode: 'light', options: {}, theme: 'light' },
  { mode: 'dark', options: {}, theme: 'dark' },
  { mode: '390px', options: { viewport: { width: 390, height: 844 } }, theme: 'light' },
  // 1280px at 400% zoom is a 320 CSS px viewport (WCAG 1.4.10).
  { mode: 'zoom400', options: { viewport: { width: 320, height: 256 } }, theme: 'light' },
  { mode: 'forced-colors', options: { forcedColors: 'active' }, theme: 'light' },
];
for (const { mode, options, theme } of modes) {
  const p = await page(options);
  for (const s of screens) {
    await open(p, s.hash, { role: s.role, theme });
    await p.screenshot({ path: `${out}/${s.name}-${mode}.png`, fullPage: true });
    if (mode === 'zoom400' || mode === '390px') {
      // Reflow: nothing but the table's own scroll region may scroll sideways.
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (overflow > 0) problems.push(`${s.name} at ${mode}: page scrolls sideways by ${overflow}px`);
    }
  }
  await p.context().close();
}
notes.push(`Screenshots: ${screens.length} screens x ${modes.length} modes in ${out}/`);

// 2. Text spacing (WCAG 1.4.12)
{
  const p = await page({ viewport: { width: 390, height: 844 } });
  for (const s of screens) {
    await open(p, s.hash, { role: s.role });
    await p.addStyleTag({
      content: '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }',
    });
    const clipped = await p.evaluate(() =>
      [...document.querySelectorAll('button, a, label, legend, th, td, p, h1, h2, h3, dt, dd')]
        .filter((el) => {
          const style = getComputedStyle(el);
          return (style.overflow === 'hidden' || style.overflowX === 'hidden') && el.scrollWidth > el.clientWidth + 1 && !el.closest('.visually-hidden');
        })
        .map((el) => el.textContent?.trim().slice(0, 40)),
    );
    if (clipped.length) problems.push(`${s.name} with text spacing: clipped text: ${clipped.join(' | ')}`);
    await p.screenshot({ path: `${out}/${s.name}-text-spacing.png`, fullPage: true });
  }
  await p.context().close();
}

// 3. Target size (WCAG 2.5.8): every control at least 24 by 24 CSS px. Inline links in sentences are exempt.
{
  const p = await page();
  for (const s of screens) {
    await open(p, s.hash, { role: s.role });
    const small = await p.evaluate(() =>
      [...document.querySelectorAll('button, a[href], input, select, textarea, summary, [tabindex="0"]')]
        .filter((el) => !(el.tagName === 'A' && el.closest('p')))
        .filter((el) => el.getClientRects().length > 0 && !el.closest('.visually-hidden'))
        .map((el) => {
          // Checkboxes and radios count their whole label row as the target.
          const target = el.closest('label') ?? el;
          const r = target.getBoundingClientRect();
          return { text: (el.getAttribute('aria-label') ?? el.textContent ?? el.tagName).trim().slice(0, 40), w: Math.round(r.width), h: Math.round(r.height) };
        })
        .filter((t) => t.w < 24 || t.h < 24),
    );
    for (const t of small) problems.push(`${s.name}: target "${t.text}" is ${t.w}x${t.h}px`);
  }
  await p.context().close();
  notes.push('Target size: every control measured on 4 screens');
}

// 4. Focus not obscured (WCAG 2.4.11) with the sticky header, and visible focus on every stop
{
  const p = await page({ viewport: { width: 1280, height: 700 } });
  await open(p, '/requests', { role: 'admin' });
  let stops = 0;
  for (let i = 0; i < 60; i++) {
    await p.keyboard.press('Tab');
    const info = await p.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const header = document.querySelector('.app-header');
      const headerBottom = header && getComputedStyle(header).position === 'sticky' ? header.getBoundingClientRect().bottom : 0;
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      const inHeader = header?.contains(el);
      return {
        text: (el.textContent ?? '').trim().slice(0, 30) || el.tagName,
        // Covered if the sticky header sits on top of the element's centre.
        hidden: !inHeader && r.top < headerBottom && (() => {
          const top = document.elementFromPoint(r.left + r.width / 2, Math.max(0, r.top + r.height / 2));
          return Boolean(top && header?.contains(top) && !el.contains(top));
        })(),
        outline: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2,
      };
    });
    if (!info) break;
    stops++;
    if (info.hidden) problems.push(`focus hidden under the sticky header: ${info.text}`);
    if (!info.outline) problems.push(`no visible focus ring on: ${info.text}`);
  }
  notes.push(`Keyboard walk: ${stops} tab stops on the request list checked for visible, unobscured focus`);
  await p.context().close();
}

// 5. Full flow across four roles, by keyboard where it matters
{
  const p = await page();
  await open(p, '/new', { role: 'requester' });
  await p.getByRole('button', { name: 'Continue' }).click();
  const summaryFocused = await p.evaluate(() => document.activeElement?.classList.contains('ui-error-summary'));
  if (!summaryFocused) problems.push('error summary did not take focus');
  await p.getByLabel(/Report title/).fill('Flow test request (sample)');
  await p.getByLabel(/What should the report show/).fill('Invented request created by the automated flow check.');
  await p.getByLabel(/^Branch/).selectOption('east');
  // Enter in a text field submits the step, like any real form.
  await p.getByLabel(/Report title/).press('Enter');
  await p.getByLabel('Table and chart').check();
  await p.getByLabel('Totals by period').check();
  await p.getByLabel(/Needed by/).selectOption('this-month');
  await p.getByRole('button', { name: 'Continue' }).click();
  await p.getByRole('button', { name: 'Submit request' }).click();
  await p.getByText('Request submitted').waitFor();
  const id = await p.evaluate(() => JSON.parse(sessionStorage.getItem('rrd-requests-v1'))[0].id);

  const act = async (role, button) => {
    await p.evaluate((r) => sessionStorage.setItem('rrd-role', r), role);
    await p.goto(`${base}#/requests/${id}`);
    await p.reload();
    await p.getByRole('button', { name: button }).first().focus();
    await p.keyboard.press('Enter');
    const dialog = p.getByRole('dialog');
    await dialog.waitFor();
    await dialog.getByRole('button', { name: button }).click();
    await p.getByRole('status', { name: 'Notifications' }).getByText(/Request/).first().waitFor();
  };
  await act('reviewer', 'Send for approval');
  await act('admin', 'Approve request');
  const final = await p.evaluate((rid) => JSON.parse(sessionStorage.getItem('rrd-requests-v1')).find((r) => r.id === rid).status, id);
  if (final !== 'approved') problems.push(`flow ended as ${final}, expected approved`);

  await p.evaluate(() => sessionStorage.setItem('rrd-role', 'viewer'));
  await p.goto(`${base}#/requests/${id}`);
  await p.reload();
  await p.screenshot({ path: `${out}/flow-viewer-sees-approved.png`, fullPage: true });
  const hasInternal = await p.getByText('Internal notes').count();
  if (hasInternal) problems.push('viewer can see internal notes');
  notes.push(`Flow: Requester created ${id}, Reviewer sent it for approval, Admin approved it, Viewer can read it without internal notes`);
  await p.context().close();
}

await browser.close();
server.close();
console.log(notes.join('\n'));
if (problems.length) {
  console.log(`\n${problems.length} problems:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('\nAll app checks passed.');
