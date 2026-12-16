# Report Request Desk

A small, documented React component library with Storybook, written usage patterns and WCAG 2.2 AA checks, plus one workflow-heavy demo app with role-based permissions.

**Built to WCAG 2.2 AA and checked as listed in the [accessibility statement](docs/accessibility-statement.md). Not yet tested with assistive technology.** All data is invented.

- Demo app: [report-request-desk.vercel.app](https://report-request-desk.vercel.app/)
- Storybook: [report-request-desk.vercel.app/storybook/](https://report-request-desk.vercel.app/storybook/)

![The request detail page as a Reviewer: request details on the left, and the approval panel on the right with “Send for approval” available and “Approve request” shown as unavailable with the reason “Only an Admin can approve or reject.”](docs/images/demo-detail-reviewer.png)

## The problem

Reporting and approval screens tend to be built one at a time. Each one re-solves the same things: a table that sorts, a form that fails without losing what was typed, a status label, a confirm dialog, and buttons that change with the user’s role. Each re-solve is a fresh chance to get accessibility wrong, usually by swapping a native element for a `div` or by silently disabling a button.

This project builds those pieces once, as a small system, and proves them in one realistic flow: a **Requester** asks for a custom report, a **Reviewer** checks it, and an **Admin** approves or rejects it. A **Viewer** can only read approved reports. The demo rebuilds the general shape of reporting-and-approval work from a previous role, with no real data, code or names.

## What is in it

| | |
| --- | --- |
| **Tokens** | Two layers (raw values, then roles), light and dark, with a test that fails the build if any contrast pair drops below 4.5:1 for text or 3:1 for controls and focus. |
| **15 components** | Button, TextField and TextArea, Select, CheckboxGroup, RadioGroup, FormField, ErrorSummary, Alert, Toast, StatusBadge, EmptyState, Dialog, Tabs, Pagination, DataTable, Stepper, PermissionGate. |
| **5 patterns** | Filter bar with a live results count; form with validation and an error summary; approval workflow; permission-aware screens; empty, loading and error states for a table. |
| **Demo app** | The Report Request Desk, with a role switcher standing in for sign-in. |
| **Docs** | A Storybook page per component (when to use, when not to, keyboard table, accessibility notes, why it is built this way, live props), [Foundations](docs/foundations.md), the [accessibility statement](docs/accessibility-statement.md), and a [decisions log](docs/decisions.md). |

Dependency direction is one way: tokens, then components, then patterns, then the demo. A test fails if a file imports from a later layer.

## Decisions

The full reasoning is in the [decisions log](docs/decisions.md). The ones that shape everything else:

- **Native HTML first.** `button`, `select`, `fieldset`, `dialog` and `table` bring keyboard and screen reader behavior for free. ARIA roles are added only for Tabs and the Stepper’s current step.
- **Built by hand, not on a headless library.** React Aria or Radix would be the faster production choice. Here, building by hand shows the focus management, roving tabindex and live regions directly. The docs say which library a production system might wrap.
- **Permissions have two modes.** Data a role must not see is removed before it renders: rows are filtered and internal fields deleted from the objects. An action a role can’t take but should know about stays on screen as `aria-disabled`, focusable, with the reason shown and linked by `aria-describedby`, and blocked in code. The workflow function checks the policy again and throws, so the UI can’t skip it.
- **Forms fail loudly and kindly.** A failed step moves focus to an error summary that links to each field. Values survive failed submits and moving between steps (WCAG 3.3.7).
- **Contrast is a test, not a judgment call.** See `src/tokens/contrast.test.ts`.

## How it is checked

| Check | Command |
| --- | --- |
| Types | `npm run typecheck` |
| Lint, including jsx-a11y rules | `npm run lint` |
| 219 tests: component behavior and keyboard, token contrast in both themes, dependency direction | `npm test` |
| axe on every story in light and dark (84 stories, 168 runs) | `npm run a11y -- dist/storybook` |
| Browser checks: reflow at 390 px and 400% zoom, text spacing, target size, visible and unobscured focus, the four-role flow with no console errors, and screenshots in light, dark, 390 px, 400% zoom and forced colors | `npm run check:app` |
| Everything, in order | `npm run check` |

CI runs all of these on every push. What these checks don’t cover, and what has not been tested, is listed in the [accessibility statement](docs/accessibility-statement.md).

## Run it

Needs Node 22 or later.

```sh
npm install
npm run dev          # demo app at http://localhost:5173
npm run storybook    # Storybook at http://localhost:6006
npm run build:all    # demo in dist/, Storybook in dist/storybook/
```

The browser checks use Playwright’s Chromium (`npx playwright install chromium`). Set `CHROMIUM_PATH` to use a browser installed elsewhere.

### Deploy on Vercel

Import the repository in Vercel. `vercel.json` sets the build command to `npm run build:all` and the output to `dist`, so one deploy serves the demo at `/` and Storybook at `/storybook/`.

## Project layout

```
src/
  tokens/       tokens.css, base.css, contrast test
  lib/          permissions, live-region announcer, focus helpers, icons
  components/   one folder per component: .tsx, .css, .stories.tsx, .test.tsx, .mdx
  patterns/     filter bar, request form, approval flow, permission screens, table states,
                and the request domain (roles, statuses, policy, invented sample data)
  demo/         the Report Request Desk app
docs/           foundations, accessibility statement, decisions log, Storybook doc pages
scripts/        axe runner, browser checks, static server
.storybook/     config, theme toolbar, viewports, a11y addon
```

## Notes from the build

- Native radios that share a `name` already give one tab stop and arrow-key selection, so the RadioGroup needs no roving tabindex.
- `aria-disabled` blocks nothing on its own. The Button stops clicks and key presses itself, and there is a test for it.
- A live region inserted together with its message is often not read. The toast region and the announcer are mounted before any message arrives.
- jsdom has no `showModal()`, so tests use a small stand-in; real focus trapping comes from the browser’s native modal dialog.
- Rendering the same workflow panel four times on one page made axe flag duplicate landmark names, which led to a `title` prop on the approval panel.

## What is missing

- A screen reader pass (VoiceOver or NVDA) and a manual keyboard-only pass by a person.
- A check in real Windows High Contrast mode; only Chromium’s forced-colors emulation was used.
- An outside accessibility review.
- Combobox, date picker, drag and drop, rich text and editable grids, left out on purpose.
- The 20 sample requests are invented for a made-up distribution business and resemble no real company or data.
- A Figma token and component sheet.

## License

MIT
