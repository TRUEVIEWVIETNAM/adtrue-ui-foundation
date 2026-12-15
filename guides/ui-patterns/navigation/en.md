## Intent

Navigation answers two questions on every screen: where am I, and where can I go. AdTRUE products use one main navigation per product (the navy sidebar), shown in the form that fits the screen: full sidebar on desktop, an icon rail on tablets, a drawer or a bottom nav on phones. Inside a page, breadcrumb shows the path back up and tabs switch between views of the same record. Keeping these few forms everywhere means people learn the product once.

## Anatomy

| Part | Component | Where |
|---|---|---|
| Main navigation | [Sidebar](/components/sidebar/) in the [App shell](/components/app-shell/) | Desktop (full width from 1200px), rail on tablets |
| Drawer | The same sidebar, opened by the menu link in the [Topbar](/components/topbar/) | Phones, below 768px |
| Bottom nav | [Bottom nav](/components/bottom-nav/) (`at-bottom-nav`) | Phones, below 768px, instead of opening the drawer for daily use |
| Path | [Breadcrumb](/components/breadcrumb/) | Top of detail pages, two levels deep or more |
| Views of one record | [Tabs](/components/tabs/) | Inside the content area |

The current item is always marked with `aria-current="page"`: in the sidebar, the bottom nav, the breadcrumb and link tabs. The CSS styles that attribute, so the visual state and the screen reader state can never disagree.

## Rules

- **Keep one main navigation per product, the navy sidebar.** People build a map of the product once; a second menu in the header or a different menu per section breaks that map.
- **Mark the current page with `aria-current="page"`, not with a custom class.** The components style the attribute, so one attribute gives both the highlight and the spoken "current page".
- **On phones, open the sidebar as a drawer with the topbar menu link (`href="#at-nav"`).** The drawer opens with `:target`, so navigation still works when JavaScript fails or has not loaded.
- **Use a bottom nav only for 3–5 destinations people switch between all the time, and make the last item "Thêm".** Each item needs a cell wide enough for its label and a 44px touch target; "Thêm" opens a page with the full menu so nothing is lost.
- **Give every bottom nav item a visible label under its icon.** Icons alone make people guess; the label is what they read.
- **Show a breadcrumb only from the second level down, and make its last item the current page, not a link.** On a top-level page it repeats the sidebar; a link to the page you are on goes nowhere.
- **Make tabs links (`?tab=…`) when each view can be loaded on its own.** The server renders the chosen tab, the URL can be shared, and the tabs work without JavaScript; the JS only upgrades them to in-page switching.
- **Give one long settings form a section nav ([Section nav](/components/section-nav/)) on the left, not tabs.** Put it in `at-grid at-grid--aside-main` with every group as an `at-card` with an id: people see the whole form and one Save button covers it. Use tabs only when each group is its own page or form.
- **Filter a list with a quick filter ([Quick filter](/components/quick-filter/)) when the choices have counts or are more than five.** Every item reads as a button and a count above 0 on a problem item gets its tone; pills stay for 2–5 views without counts.

## Do and don't

The sidebar marks the current section with `aria-current="page"`; the count badge is muted, the selected item is the only filled colour.

<!-- example: sidebar -->

On phones the topbar menu link opens the sidebar as a drawer. It points at the sidebar's `id` and carries an `aria-label`.

<!-- example: topbar-menu -->

### Topbar anatomy

The 56px topbar is split by `at-topbar__spacer` into two calm zones — never left empty on the left and never filled with page CTAs or raw account rows:

- **Left:** `at-topbar__menu` (phones only) + context (`at-topbar__title`, or `at-topbar__crumb` wrapping title + `at-topbar__sep` + `at-topbar__current`). Below 600px, `.at-topbar__crumb` hides automatically because the page header right below already shows the page title.
- **Right:** global tools (`at-topbar__search`, `at-topbar__action` icon links) and the account menu (`details.at-menu.at-menu--end`, or `<TopbarAccount>` in React) holding user name/email in `.at-menu__label` and a `<form method="post">` sign-out button. Products may also add compact global status/switcher items (`at-indicator`, `at-tooltip`, `at-badge`, `at-status`, `at-select`, `at-combobox`, `at-segmented`, `at-search`, `at-popover`, `at-icon-btn`).
- **Light / dark:** every app with a topbar places the Color scheme toggle (`details.at-menu.at-scheme` with `data-at-scheme`, or `<ColorSchemeToggle>` in React) right before the account menu. It offers Light / Dark / System and remembers the choice in `localStorage` and the at-color-scheme cookie. Every page, sign-in and error pages without a topbar included, loads `adtrue-scheme.js` in `<head>` (no `defer`; `<ColorSchemeScript />` in React) so the choice applies before the first paint, without a flash. Servers (Go, Next) may read the cookie to render `data-theme` on `<html>` up front.
- **Keep off the topbar:** primary/page action buttons (`at-btn` belongs in `.at-page-header__actions`), secondary `<nav>` bars, `<h1>`–`<h6>` headings, bare text/email spans, and bare sign-out links or forms (`AT-TOPBAR-01`).

<!-- example: topbar-account -->

<!-- example: topbar-bare-logout -->

For a product used mainly on phones, a bottom nav keeps the four most used destinations one tap away, and "Thêm" leads to the full menu page.

<!-- example: bottom-nav -->

<!-- example: breadcrumb -->

<!-- example: tabs-links -->

<!-- example: bottom-nav-too-many -->

<!-- example: bottom-nav-icons-only -->

<!-- example: menu-no-label -->

### Bottom nav or drawer

| Choose | When |
|---|---|
| Bottom nav (`at-bottom-nav`) | The product is used mostly on phones (field staff checking screens, a sales rep looking at campaign results) and has 3–5 main destinations people switch between many times per session. |
| Drawer (app shell) | More destinations than five, deep sections, or admin tools mostly used on desktop. Phones still work, but people open the menu less often. |

Both can live together: with a bottom nav, the drawer is still there for the full menu, and "Thêm" can lead to the same list. Inside the app shell add `at-shell--bottom-nav` so the end of the page stays above the bar. The bottom nav is hidden from 768px, where the sidebar takes over, so desktop users never see two navigations.

## Accessibility

- The sidebar is an `aside` with `aria-label`; the bottom nav, breadcrumb and tab list are each a `nav` with its own `aria-label` ("Điều hướng chính", "Đường dẫn", "Chi tiết màn hình"), so landmarks are distinct.
- Exactly one item per navigation has `aria-current="page"`.
- Icon-only links (the topbar menu, the account link) need an `aria-label`; the bottom nav never relies on `aria-label` alone because its labels are visible.
- Bottom nav items are at least 44px tall and the bar keeps `env(safe-area-inset-bottom)` free, so the home indicator does not cover them.
- With JavaScript, tabs gain `role="tablist"`, arrow key movement and `aria-selected`; without it they stay plain links, which are already accessible.

## Extending

- **A second level inside a section** (for example settings with many pages): use link tabs or an `at-list` of links on the section's landing page. Do not nest a second sidebar or add sub-items under sidebar items; the sidebar has no tree mode.
- **More than five phone destinations:** keep four in the bottom nav, put the rest on the "Thêm" page as an `at-list` of links grouped by the same sections as the sidebar (`at-sidebar__section` names).
- **A badge on a destination** (new alerts, offline screens): use `at-sidebar__count` in the sidebar and `at-bottom-nav__badge` in the bottom nav; keep the number short ("99+").
- **Collapsible desktop sidebar:** place `at-sidebar__toggle` inside `at-sidebar__footer` (with `data-at-js-only hidden`) so desktop users (`>=1200px`) can collapse to the 64px rail with floating tooltips and `localStorage` persistence; for SSR without flicker, set `data-collapsed="true|false"` on `.at-shell` from a cookie. Placing `at-sidebar__logo-mark` (`brand/logo-mark.png`) next to `at-sidebar__logo` inside `at-sidebar__brand` switches automatically to the 32×32px square mark in rail mode (optional; omitting it keeps the legacy cropped fallback).
- **Filters that look like tabs**: a range or a view ("Hôm nay", "Tuần này", "7 / 14 / 30 ngày") is `at-segmented`; a list filter with counts is `at-quick-filter`. Neither is tabs, because they filter one view rather than move between sections.
- Do not invent a top navigation bar, mega menu or floating action button: none exists in the foundation, and each would compete with the sidebar. If a product truly needs one, raise it with the design system team.
