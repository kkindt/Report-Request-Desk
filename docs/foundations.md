# Foundations

Every component reads its color, spacing, type, radius and focus values from `src/tokens/tokens.css`. Nothing in a component is a raw hex value or a magic number.

## Two layers of tokens

1. **Raw values** are a fixed scale with no meaning: `--raw-teal-700`, `--raw-frost-100`, `--space-4`.
2. **Roles** name a job: `--surface`, `--text-muted`, `--border-strong`, `--accent`, `--danger`, `--focus-ring`.

Components use roles only. Light and dark are two sets of role values on `[data-theme="light"]` and `[data-theme="dark"]`, so no component ever checks which theme is on. Changing what “accent” means is a one-line change.

## Color roles

| Role | Used for | Light | Dark |
| --- | --- | --- | --- |
| `--page` | Page background | frost grey `#eef2f5` | `#0f1619` |
| `--surface` | Panels, inputs, dialogs | white | `#172126` |
| `--surface-sunken` | Table headers | `#f5f8fa` | `#121b1f` |
| `--surface-neutral` | Hover, neutral badge | `#eef1f4` | `#223037` |
| `--surface-selected` | Selected rows, current step | `#e6f3f2` | `#12302f` |
| `--border` | Hairline panel borders (decorative) | `#d3dbe1` | `#2c3a41` |
| `--border-strong` | Control borders (must reach 3:1) | `#7a8a96` | `#7d8f99` |
| `--text` | Body text | `#17232b` | `#e4ecef` |
| `--text-muted` | Hints, secondary text | `#4b5a66` | `#a5b4bc` |
| `--accent` | Primary actions, links, selection | deep teal `#0d6466` | `#5cc2bc` |
| `--on-accent` | Text on accent | white | `#08201f` |
| `--focus-ring` | Focus outline | `#0d6466` | `#7dd3ce` |
| `--danger`, `--success`, `--warning`, `--info` | Status text and borders | | |
| `--*-surface` | Status backgrounds | | |

Panels use hairline borders and no shadows. The deep teal accent is kept for primary actions, links and selection, so the permission-aware workflow is the busiest thing on screen.

## Contrast is tested, not eyeballed

`src/tokens/contrast.test.ts` reads `tokens.css`, resolves each role to its raw value in both themes, and checks every pair the components draw:

- Text pairs at **4.5:1** or more (WCAG 1.4.3): body, muted and accent text on every surface; labels on primary and danger buttons; each status color on its own tinted background.
- Control boundaries, selected indicators and the focus ring at **3:1** or more (WCAG 1.4.11).

The build fails if any pair drops below its ratio. Hairline `--border` is decorative (panels are also separated by background), so it is not held to 3:1; anything a user must see to operate a control uses `--border-strong`.

Status colors always come with an icon and a text label.

## Spacing, type and shape

- Spacing: a 4 px base, `--space-1` (4 px) to `--space-7` (48 px).
- Type: the system font stack, 14 / 16 / 18 / 22 / 28 px, line height 1.5 for text and 1.25 for headings. Sentence case everywhere, no all-caps labels.
- Radius: 4 px, 6 px, and a pill for badges.

## Focus

A 3 px outline in `--focus-ring` with a 2 px offset, on `:focus-visible`. It meets 3:1 against the page and panels in both themes. Page headings that take focus after navigation do not show a ring, because they are not controls.

## Targets

`--target-min` is 24 px (WCAG 2.5.8). `--target-comfortable` is 44 px and is used for buttons, inputs, tabs and pagination.

## Motion and forced colors

- `prefers-reduced-motion: reduce` turns transitions and the spinner animation down to near zero.
- Components that draw state with background color also draw it with a border, a bar or a dashed outline, so it survives `forced-colors: active`, where backgrounds are replaced.

## Icons

Ten inline SVG icons on a 20 px grid in `src/lib/icons.tsx`: info, success, warning, error, close, chevron, sort, lock, draft and clock. They use `currentColor`, are always `aria-hidden`, and never carry meaning alone.
