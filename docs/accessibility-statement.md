# Accessibility statement

**Report Request Desk is built to WCAG 2.2 AA and checked as listed below.** Automated tools find only part of the problems, and **it has not been tested with assistive technology** (VoiceOver or NVDA). That pass is Kristopher’s to do; until it is done, every row below that depends on a screen reader says so.

Last updated: 2026-12-22.

## How it was checked

Each result names the layer that produced it.

| Layer | What it is | When it runs |
| --- | --- | --- |
| **Token test** | `src/tokens/contrast.test.ts`: every text and UI color pair in both themes | `npm test`, CI |
| **Unit tests** | Vitest and Testing Library in jsdom: names, roles, states and keyboard behavior per component | `npm test`, CI |
| **axe** | axe-core 4.14 on every Storybook story, light and dark, WCAG 2.0 to 2.2 A and AA plus best practices | `npm run a11y`, CI |
| **Browser checks** | `scripts/check-app.mjs` in headless Chromium: reflow at 390 px and at 320 px (400% zoom), text spacing, target sizes, focus visibility, the four-role flow | `npm run check:app`, CI |
| **Screenshots** | The same script saves light, dark, 390 px, 400% zoom, forced colors and text-spacing screenshots, which were looked at | `npm run check:app` |
| **Manual keyboard** | Not done yet by a person. The browser checks walk the tab order by script. | Kristopher |
| **Screen reader** | Not tested with assistive technology. | Kristopher |

Result: on 2026-12-22, all 288 tests passed (behavior, token contrast and dependency-direction tests), axe found no violations on 84 stories in both themes (168 runs), and the browser checks found no problems.

Limits worth knowing: jsdom does not do layout or real focus trapping, so dialog trapping relies on the browser’s native `showModal()`. Chromium’s forced-colors emulation applies the media query but not a real high-contrast palette, so the forced-colors screenshots are a rough check only.

## WCAG 2.2 criteria new in 2.2

| Criterion | Level | How the library meets it | How it was checked | Result |
| --- | --- | --- | --- | --- |
| 2.4.11 Focus Not Obscured (Minimum) | AA | The header is sticky only on screens at least 1024 px wide and 640 px tall. `scroll-padding-top` is set from the header height token. Dialogs are modal, so nothing behind them takes focus. | Browser checks: 36 tab stops on the request list, none covered by the header | Met (scripted walk only) |
| 2.5.7 Dragging Movements | AA | Nothing in scope uses dragging. Drag and drop is out of scope. | Review | Met |
| 2.5.8 Target Size (Minimum) | AA | Every control is at least 24 by 24 px; buttons, inputs, tabs and pagination are 44 px. Checkbox and radio rows are 44 px tall. Inline links in sentences are exempt. | Browser checks measure every control on four screens | Met |
| 3.2.6 Consistent Help | A | The Help link sits in the same place in the header (last, after Settings) on every demo screen. | Screenshots | Met |
| 3.3.7 Redundant Entry | A | The request form holds every step in one state object; values survive a failed submit and moving between steps. Editing a draft starts with its saved values. | Unit test on RequestForm | Met |
| 3.3.8 Accessible Authentication (Minimum) | AA | The demo has no sign-in. A role switcher in Settings stands in for it. | Documented | Not applicable |

## Established criteria that needed the same care

| Criterion | Level | How | Checked by | Result |
| --- | --- | --- | --- | --- |
| 1.1.1 Non-text Content | A | Icons are `aria-hidden` and always next to text. | axe, review | Met |
| 1.3.1 Info and Relationships | A | Native table with caption and scopes; fieldsets with legends; labels tied to inputs; headings in order. | axe, unit tests | Met (not tested with AT) |
| 1.3.5 Identify Input Purpose | AA | The demo collects no personal data. TextField passes `autoComplete` through for apps that do. | Review | Not applicable in demo |
| 1.4.1 Use of Color | A | Status, errors, selection and unavailable actions all carry text, an icon, a border or a pattern as well as color. | Review, screenshots | Met |
| 1.4.3 Contrast (Minimum) | AA | Text pairs at 4.5:1 in both themes. | Token test, axe | Met |
| 1.4.10 Reflow | AA | Single column at 320 px. Only the data table scrolls sideways, inside its own labelled, focusable region. | Browser checks at 390 px and 320 px | Met |
| 1.4.11 Non-text Contrast | AA | Control borders, focus ring and selected indicators at 3:1 in both themes. | Token test | Met |
| 1.4.12 Text Spacing | AA | No fixed heights on text containers. | Browser checks with the WCAG spacing stylesheet injected; screenshots | Met |
| 1.4.13 Content on Hover or Focus | AA | Nothing appears on hover or focus. Reasons for unavailable actions are always visible. | Review | Met |
| 2.1.1 Keyboard | A | Native controls; Tabs add arrow keys, Home and End; the table scroll region is focusable. | Unit tests per component, browser flow | Met (manual pass not done) |
| 2.1.2 No Keyboard Trap | A | Only the modal dialog holds focus, and Escape closes it. | Unit tests | Met |
| 2.2.1 Timing Adjustable | A | Success toasts leave after 6 s and pause on hover and focus; error toasts never leave on their own. Nothing that carries an error times out. | Unit tests | Met |
| 2.3.3 Animation from Interactions | AAA (followed anyway) | `prefers-reduced-motion` turns transitions off. | Review | Met |
| 2.4.1 Bypass Blocks | A | Skip link to the main content. | Browser checks | Met |
| 2.4.2 Page Titled | A | Each demo screen sets a document title. | Review | Met |
| 2.4.3 Focus Order | A | DOM order matches visual order. After navigation, focus moves to the page heading; after a step change, to the step heading; after a failed submit, to the error summary; after a dialog, back to the opener. | Unit tests, browser checks | Met (manual pass not done) |
| 2.4.6 Headings and Labels | AA | Every control has a visible label; sections have headings. | axe, review | Met |
| 2.4.7 Focus Visible | AA | 3 px outline on every control. | Browser checks on every tab stop of the list page | Met |
| 3.3.1 Error Identification | A | Error summary plus an inline message with a hidden “Error:” prefix and an icon. | Unit tests | Met (not tested with AT) |
| 3.3.2 Labels or Instructions | A | Labels, hints, and “(required)” in words. | Review | Met |
| 3.3.3 Error Suggestion | AA | Each message says how to fix it. | Review | Met |
| 4.1.2 Name, Role, Value | A | Native elements first; ARIA only for Tabs, Stepper’s `aria-current`, `aria-disabled` and `aria-sort`. | axe, unit tests | Met (not tested with AT) |
| 4.1.3 Status Messages | AA | Toasts, the filter results count and sorting use polite live regions that exist before their messages. | Unit tests | Partly met: not tested with AT |

## Forced colors (Windows high contrast)

Borders are drawn on every control and state, so they survive when backgrounds are replaced. Checked with Chromium’s `forced-colors: active` emulation and screenshots only. **Not tested in Windows High Contrast mode.**

## Known gaps

- Not tested with a screen reader.
- No manual keyboard-only pass by a person yet; the scripted walk covers the request list and the four-role flow.
- No outside accessibility review.
- Out of scope on purpose, because they are the hardest to make accessible and a half-working one does more harm than none: combobox, date picker, drag and drop, rich text, and data grids with cell editing.

## Reporting a problem

Open an issue on the GitHub repository with the page, what you expected, and the browser and assistive technology you used.
