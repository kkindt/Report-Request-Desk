# Decisions log

Each entry records a choice, the date, and why. When a choice changes, add a new entry rather than editing the old one.

## 2026-12-15: Native HTML first

`button`, `select`, `fieldset`, `dialog`, `details` and `table` come with keyboard behavior and screen reader support that a hand-built widget has to rebuild. A custom role is added only where no native element does the job: Tabs, and `aria-current="step"` on the Stepper. The most common accessibility bugs come from replacing a native element with a `div`.

## 2026-12-15: Build by hand, don’t wrap a headless library

Radix or React Aria would be the faster route in production, and a production system might well wrap React Aria. For this library, hand-built components show the focus management, roving tabindex and live regions directly, and there is no dependency to explain. No CSS framework, headless UI library or state library.

## 2026-12-15: Two-layer semantic tokens

Raw values feed named roles; components use only roles; light and dark are two sets of role values. A component never branches on theme, and a design change happens in one place.

## 2026-12-15: Contrast is a test

`contrast.test.ts` fails the build if a text pair is below 4.5:1 or a control boundary or focus ring is below 3:1, in either theme. Status colors always pair with an icon and a label. Hairline panel borders are decorative and exempt; control borders use `--border-strong`.

## 2026-12-15: Permissions have two modes

Data a role must not see is removed before it renders: rows are filtered and internal fields are deleted from the objects (`visibleRequests`, `redact`). An action a role can’t take but should know exists is shown as `aria-disabled` with the reason visible and linked through `aria-describedby`, and is still blocked in code. A real `disabled` is used only when there is nothing to explain (Pagination at the ends). `applyAction` checks the policy again and throws, so the UI can’t skip it.

## 2026-12-15: Forms fail loudly and kindly

A failed submit moves focus to an error summary that links to each field; each field shows its own message; entered values survive a failed submit and moving between steps. Validation runs on submit or Continue, not while typing.

## 2026-12-15: Keep the native select and native radios

Select stays a native `<select>`, styled only when closed. RadioGroup relies on the browser’s own arrow-key behavior for radios that share a name, instead of adding a roving tabindex by hand. Both are better supported than anything hand-built.

## 2026-12-15: ErrorSummary is a named section, not an alert

It takes focus when it appears, which already causes it to be read. Adding `role="alert"` as well would read it twice on some screen readers.

## 2026-12-15: The results count waits for a pause

The visible count in the filter bar updates at once. The live-region copy changes only after 500 ms without typing, so a screen reader is not interrupted on every key press.

## 2026-12-15: `form role="search"` instead of `<search>`

The newer `<search>` element is not yet mapped to the search landmark by every screen reader and test tool. A form with `role="search"` is.

## 2026-12-15: Sticky header only on large screens

On small screens and at high zoom a sticky header covers a large part of the view and can hide focused elements. It is sticky only at 1024 by 640 px and up.

## 2026-12-15: The page heading takes focus after navigation

The demo is a single-page app. After a route change, focus moves to the new page’s `h1` (with `tabIndex={-1}` and no focus ring), so reading and tabbing start at the new content.

## 2026-12-15: Component count

The brief caps the library at about 15 components and lists them in 15 rows. Three rows name two components each (TextField and TextArea, CheckboxGroup and RadioGroup, FormField and ErrorSummary). Those become 17 folders, because TextArea shares the TextField folder and the others get their own. Nothing was added beyond the brief’s list.

## 2026-12-15: Hosting

The demo app is the Vercel site root, and Storybook is built into `dist/storybook` so it is served at `/storybook/` from the same deploy. One project, one build command, one URL to share.

## 2026-12-15: Demo data is shared by patterns and the demo

The 20 invented requests live in `src/patterns/requests/sampleRequests.ts`, so pattern examples and the demo use the same records without the patterns layer importing the demo.

## 2026-12-15: TypeScript 7 for type checking, TypeScript 6 beside it for Storybook

TypeScript 7 does not ship the compiler API that Storybook uses to read component props for Controls and the docs args table. Following Storybook’s own instructions, `package.json` installs TypeScript 7 as `@typescript/native` (which provides `tsc`) and TypeScript 6 as `typescript` (which Storybook reads). Remove the alias when Storybook supports TypeScript 7 directly.

## 2026-12-15: Query logic lives in pure functions

Search, the status filter, sorting and paging moved out of `RequestList` and `RequestTable` into `src/patterns/requests/query.ts`, so they can be unit tested without rendering. Behaviour did not change: search matches title, ID or requester, ignoring case; numbers sort numerically and everything else with `localeCompare`; a page past the end is clamped. `visibleRequests` still runs first, so a filter can only narrow what a role may see. `DataTable` keeps its own comparison because components must not import from patterns.

## 2026-12-15: Locked actions are grouped by reason

The approval panel used to show every unavailable action as its own aria-disabled button with its own reason, so a Requester saw three locked buttons and a Reviewer saw the same sentence twice. Allowed actions now come first. Unavailable actions that share a reason sit together below them with one reason line, and each button points to it with `aria-describedby`. They stay focusable and still block activation, so the "shown with reason" rule from the brief holds.

## 2026-12-15: A finished step can carry its outcome

`Stepper` steps take an optional `outcome`. The approval panel uses it so a rejected request's Decision step says "Rejected" with the error icon and a danger border, instead of "Done" with a check mark like an approval.

## 2026-12-15: Status is the second table column

On a 390px screen only the first three columns fit before the table scrolls sideways. Status now comes right after the title so it stays in view, and the Requester column is left out for the Requester role, who only sees their own requests.

## 2026-12-15: "Waiting on you" comes from the policy

The request list shows how many requests are waiting on the current role, with a button that filters to them. `waitingOn` in `domain.ts` counts a request when the role may take a forward step on it (submit, send for approval, approve), using the same `can` check as the buttons, so the banner can never disagree with what the detail page lets the role do. Viewers have no forward steps, so they see no banner.

## 2026-12-15: Demo role shortcuts sit beside the reason, not inside it

Unavailable actions in the demo now offer a quiet "Switch to Admin to try it" button, found with `roleThatCan` from the same policy. The reason text stays a plain product sentence (the old "Switch to the Requester role to try it." was removed from the create reasons), because a real app would have no role switcher. `ApprovalFlow` only shows the shortcut when given `onTryAs`, so the pattern stays usable outside the demo. After switching, focus moves to the page heading, because the pressed button may not exist for the new role. No button appears when no role can act at this stage.

## 2026-12-15: Storybook uses the project's colors

`.storybook/manager.ts` sets a light theme with the library name, the teal accent and the frost-grey sidebar, and the title links back to the demo. Values are copied from the light role tokens, since the manager UI can't read CSS custom properties.

## 2026-12-16: Admins can return a request for changes

An Admin looking at a request awaiting approval can now return it to the requester with a note, as a Reviewer can during review. Rejecting ends a request, so an approver who only wants a change needed a gentler option. The policy, the permission matrix (a new "Return a request awaiting approval" row) and the next-step text all say so.

## 2026-12-16: Live mode

The Help page has a "Live mode" switch (a button with `aria-pressed`, like the theme toggle). Live mode shows the app as a client would use it: the role is locked to the current one, and the role switcher, the "Demo only" notice, the guided start, the table-state demo controls, the "Switch to … to try it" shortcuts, the reset button and the Storybook link are hidden. "Who can do what" becomes "What you can do", with only the signed-in role's column and without the actions that role can't see. The switch stays on the Help page in both modes, so a visitor is never stuck. The choice is kept in `sessionStorage`, like the role. The invented names and titles still carry "(demo)" and "(sample)" until the synthetic data is replaced.

## 2026-12-16: Guided start on the request list

In demo mode the list opens with a dismissible info banner listing the four-step flow, so a first-time visitor doesn't have to find the Help page. Dismissing it moves focus to the page heading and is remembered for the tab.

## 2026-12-16: Settings tab

The role switcher and theme toggle moved out of the header into a Settings screen, with live mode (moved from Help). The header now holds navigation, Settings and Help, which saves about 45 px on a phone and gives later settings a home. Help stays the last header link on every screen (3.2.6). The demo notice keeps a "Change role" link, and the "Switch to … to try it" buttons still switch role in place.

## 2026-12-16: Copy a rejected request

A rejection is final, so its requester gets "Copy into a new draft" instead of a locked Edit button. The new draft opens with the rejected request's details (3.3.7 Redundant Entry), and its history says which request it came from.

## 2026-12-16: Sample data reads like a real product

The 20 requests now have hand-written titles, descriptions and internal notes for a made-up distribution business, and the people have ordinary invented names without "(demo)". Statuses, IDs and dates are unchanged, so tests and flows behave the same. The data is still fictional and resembles no real company; demo mode still says so on every screen.

## 2026-12-17: Readability pass

A refactor with no change to what the app or the library does. Repeated code now has one home, so a reader finds each idea in one place:

- `src/demo/storage.ts` wraps Web Storage, so a blocked `sessionStorage` or `localStorage` fails quietly everywhere. The role was the one place that could throw; `useRole` (in `mode.ts`, next to `useMode`) now also ignores a saved value that isn't a real role.
- `src/demo/page.tsx` holds the page heading (`PageTitle`, `focusPageTitle`), the back link and the "can't open this" page that the detail and editor screens shared.
- `src/demo/ToggleSwitch.tsx` is the one track-and-thumb switch behind both "Dark theme" and "Live mode". Its CSS class is now `app-switch`, since it is no longer only for the theme.
- `optionLabel` in the domain replaces three local lookups of an option's label. `toFormValues` and `fromFormValues` sit beside the form's values type, instead of one half in the editor screen and the other in the store.
- `WorkflowAction` is defined once and `RequestAction` builds on it, so the transition table needs no non-null assertion. In `ApprovalFlow` each note rule carries its own "missing" message, and grouping locked actions by reason is a named function.
- Removed CSS left over from the header role switcher and the Help-page live switch.

## 2026-12-22: Count components by folder

The docs now say 17 components, one per folder in `src/components/`, with TextArea counted as part of TextField. The earlier "15" counted rows in the brief, which did not match the list beside it.

## 2026-12-22: The guided start opens on request

The four-step guide on the request list is now one line that expands (a native `details`), still dismissible. Open by default, it pushed the first request below the fold on a laptop, so a first-time visitor saw instructions instead of the product.
