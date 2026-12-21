## Intent

The topbar is the one bar every AdTRUE screen shares. People look at it to know which company and section they are in, to search, and to reach their account; they do not read it. That only works if each item is always in the same place and the bar stays short. This page fixes what goes on the 56px [Topbar](/components/topbar/), in what order, how many buttons fit and how it shrinks on phones.

## Anatomy

`at-topbar__spacer` splits the bar into two zones. The left is never empty; the right never holds page actions or bare account rows.

| Zone | Order | Classes |
|---|---|---|
| Left | Menu button (phones only), then the title or the breadcrumb | `at-topbar__menu`; `at-topbar__title`, or `at-topbar__crumb` wrapping the company name + `at-topbar__sep` + `at-topbar__current` |
| Right | Global search, assistant or right panel, notifications, help, Color scheme toggle, account menu | `at-topbar__search`, `at-topbar__action` icon links, `details.at-menu.at-scheme`, `details.at-menu.at-menu--end` |

- **Left context:** below 600px `.at-topbar__crumb` hides by itself, because the [Page header](/components/page-header/) right below already shows the page title.
- **Account menu:** `details.at-menu.at-menu--end` (or `<TopbarAccount>` in React) holds the name and email in `.at-menu__label`, then account links, then sign-out as a button inside `<form method="post">`.
- **Light / dark:** every app with a topbar places the Color scheme toggle (`details.at-menu.at-scheme` with `data-at-scheme`, or `<ColorSchemeToggle>` in React) right before the account menu. It offers Light / Dark / System and remembers the choice in `localStorage` and the at-color-scheme cookie. Every page, sign-in and error pages without a topbar included, loads `adtrue-scheme.js` in `<head>` (no `defer`; `<ColorSchemeScript />` in React) so the choice applies before the first paint, without a flash. Servers (Go, Next) may read the cookie to render `data-theme` on `<html>` up front.
- **Other compact items** a product may add on the right: `at-indicator`, `at-tooltip`, `at-badge`, `at-status`, `at-select`, `at-combobox`, `at-segmented`, `at-search`, `at-popover`, `at-icon-btn`.

## Rules

- **Keep the fixed order.** Left: menu button, then title or breadcrumb. Right: search, assistant, notifications (with an [Indicator](/components/indicator/) count), help, then Color scheme and the account menu.
- **At most 4 icon buttons before the account menu.** A fifth goes into the account menu or a "…" menu.
- **Switching company or workspace lives in the account menu.** Put it on the bar only when people switch many times a day.
- **Global search finds any object and opens the [Command palette](/components/command-palette/);** filtering a list stays in the page header or the table toolbar, never on the topbar.
- **Below 600px only the menu button, the title, search (shrunk to an icon button) and the account menu remain;** the other buttons move into the account menu.
- **Mark a non-production environment** (staging, demo) with a thin [Alert](/components/alert/) banner (`at-alert--banner`) above the topbar; never recolor the topbar.
- **Keep off the topbar:** page action buttons (`at-btn` belongs in `.at-page-header__actions`), a second `<nav>`, `<h1>`–`<h6>` headings, bare text or email, and bare sign-out links or forms. The linter reports these as `AT-TOPBAR-01`.

## Do and don't

<!-- example: topbar-account -->

<!-- example: topbar-order -->

<!-- example: environment-strip -->

<!-- example: topbar-bare-logout -->

<!-- example: topbar-too-many -->

## Accessibility

- The topbar is a `header` landmark; it holds no `h1` (the page title is in the page header) and no second `nav`.
- Every icon button has an `aria-label` that names where it leads ("Thông báo", "Trợ giúp"); a count on an icon is repeated in `.at-sr-only` text ("3 thông báo mới").
- The menu button, the account menu and the Color scheme toggle are reachable by keyboard in the visual order; menus close with Esc and return focus to their trigger.
- The environment strip uses `role="note"`, not an alert, so it is not announced again on every page.

## Extending

- **A new global tool** (a language switcher, a status of the screen network): check the four-button limit first; if the bar is full, the tool goes into the account menu. Add it to the order above before shipping it.
