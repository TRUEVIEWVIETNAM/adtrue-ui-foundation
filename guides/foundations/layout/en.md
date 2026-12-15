## Intent

Every AdTRUE screen sits in the same frame: a navy sidebar, a topbar and a main area that starts with a page header. Reusing the frame means people never relearn where navigation, the page title or the main action is. This page explains the frame, the width and grid of the content, and the spacing between blocks, so a screen the foundation does not ship still lines up with the others.

## Anatomy

| Part | Class | What it does |
|---|---|---|
| App shell | `at-shell` (`data-at-shell`) | Grid of sidebar, topbar and main. `at-shell--fit` makes it exactly one viewport tall (chat, map, editor). |
| Sidebar | `at-shell__sidebar` holding `at-sidebar` | Navy `#1b1440` navigation with the logo. Full 240px wide on large screens, an icon rail on tablets, a drawer on phones (see [Responsive](/foundations/responsive/)). |
| Topbar | `at-shell__topbar` holding `at-topbar` | Menu button (phones), company or workspace name, account actions. |
| Main | `at-shell__main` | The page. Padding `--at-space-4`, `--at-space-6` from 768px. |
| Page header | `at-page-header` | The page's only h1, a one-line description (a count or status) and the page's actions. |
| Content | `at-stack at-stack--gap-4` | The blocks of the page (cards, filters, tables), `--at-space-4` (16px) apart. |

The page background is `--at-color-bg` (about `#fafafa`); cards and tables are white surfaces (`#fff`) with a 1px border (about `#e4e4e7`).

## Rules

- **Start every page with one `at-page-header` and one h1.** The title tells people and screen readers where they are, and a second h1 breaks the page outline.
- **Put at most one filled button in the page header.** It is the page's main action ("Tạo chiến dịch"); exports and secondary actions are `at-page-header__link` or default buttons.
- **Space blocks with `at-stack at-stack--gap-4`, not margins.** One gap of 16px between all blocks keeps the rhythm of every page the same, and margins on single blocks drift apart over time. Inside `at-stack` and `at-grid` the gap is the only space: page header, breadcrumb, field, pagination and tabs without a panel drop their outer margin there.
- **Lay out sibling cards with `at-grid`, never with a table or hand-written flex.** The grid already collapses to one column on phones (2 columns from 768px, up to 4 from 1024px) and keeps DOM order equal to visual order.
- **Let the shell set the width; use `at-container` only outside it, and `at-container--narrow` for a single form.** Content inside the shell fills the main area; a stand-alone page stops at 1440px, and a form reads best at 720px or less.
- **Keep spacing on the 4px grid with `--at-space-*` tokens.** Values off the grid (10px, 30px) make blocks almost-but-not-quite aligned, which reads as a mistake.

<!-- example: page-structure -->
<!-- example: margin-spacing -->
<!-- example: two-titles -->

## Extending

**Two columns.** Use `at-grid at-grid--cols-2` and give each card `at-grid__cell` as well (`at-card at-grid__cell`). The columns are equal, the gap is `--at-space-4`, and on phones they stack in DOM order, so put the more important block first.

<!-- example: two-column -->

**Forms.** A single form page goes in `at-container at-container--narrow`; fields stack with `at-stack at-stack--gap-4`. Two short fields side by side (for example start and end date) use `at-grid at-grid--cols-2` with `at-field at-grid__cell`.

<!-- example: narrow-form -->

**A layout the foundation does not ship** (a wide main column with a narrow side column, a toolbar pinned above a list): compose it from `at-stack` (rows with `at-stack--row`, `at-stack--wrap`, `at-stack--between`, `at-stack--align-end`) and `at-grid`. If you must write CSS, write it in your own layer with tokens only (`gap: var(--at-space-4)`, `padding: var(--at-space-6)`), name your classes without the `at-` prefix, collapse to one column below 768px, and keep DOM order equal to visual order. Do not nest `at-container`, do not add a second sidebar, and do not move navigation into the page header.

A main column with a fixed-width side panel (for example two thirds and one third) is not shipped; ask the AdTRUE UI team before building one so it can join the foundation.
