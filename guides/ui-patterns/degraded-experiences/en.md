## Intent

AdTRUE screens are used on slow 4G at a mall, on locked-down office laptops, by accounts with limited roles, and while a back-end service is down. A screen that only works when everything goes right fails exactly when people need it. This page shows how to keep each screen useful when something is missing: JavaScript, the network, a permission, or part of the data.

The order is always the same: build the screen so it works with HTML and a server alone, then let JavaScript make it faster and smoother.

## Anatomy

| What is missing | What still works | Building blocks |
|---|---|---|
| JavaScript | Navigation, menus, tabs, dialogs, forms | `:target` drawer, `<details>` menus, link tabs, dialog route (`<dialog open>` in the page), plain forms |
| A control that truly needs JavaScript | The rest of the page; the control is not shown | `data-at-js-only` with `hidden` |
| The network, or one request | What was already loaded; the failed part says so | `at-alert` with a retry, values shown as "—" |
| A permission | Everything the role may see; the forbidden page explains why | `at-result` with `at-result__code` (403) |
| Part of the data | The parts that loaded | Per-widget message instead of a whole-page error |

## Rules

- **Build every flow to work without JavaScript first.** JavaScript fails to load more often than teams think (slow networks, blocked scripts, errors in one bundle), and an HTML-first screen keeps working when it does.
- **Mark controls that only work with JavaScript with `data-at-js-only` and `hidden`.** Each behavior reveals its own controls when it runs: the table toolbar and column chooser (table), the color-scheme toggle (scheme), copy buttons (copy), reveal buttons (reveal), the sidebar collapse toggle (shell), the password show button and the notification close button. The bulk bar stays hidden until a row is selected. People without JavaScript never see a button that does nothing.
- **Give every view state a URL.** Tabs, filters, sort and dialogs as links (`?tab=…`, `?sort=…`, a dialog route) work without JavaScript, survive a reload and can be shared.
- **Keep what loaded when one part fails.** One failed request should cost one widget, not the whole page; show the error where the data would be, with a retry.
- **Tell people they lack permission instead of hiding it as emptiness.** An empty list makes people think the data is gone; a 403 page says the data exists and who can grant access.
- **Never lose what people typed.** When saving fails offline, keep the form filled and say it was not saved, because retyping a schedule is worse than any error message.

## Do and don't

Menus use `<details>`: without JavaScript the summary still opens and closes the list.

<!-- example: details-menu -->

Tabs are links: without JavaScript the server renders the chosen panel and marks the tab with `aria-current="page"`.

<!-- example: link-tabs -->

The export is a plain link that works everywhere; "Sao chép bảng" needs the clipboard API, so it carries `data-at-js-only` and `hidden` and appears only when JavaScript runs.

<!-- example: js-only-control -->

Buttons that depend on a script but are visible without it: people click and nothing happens.

<!-- example: js-only-visible -->

Tabs as buttons with no URL: without JavaScript the other panels can never be reached, and a link cannot point to "Báo cáo".

<!-- example: button-tabs -->

## Accessibility

- Without JavaScript, the `:target` drawer and `<details>` menus are operated with the keyboard like any link or summary; nothing extra is needed.
- A control hidden with `hidden` is also hidden from screen readers, which is what we want while it does not work.
- Error and offline messages use `role="alert"` so they are announced; a value that failed to load is written as "—" with text next to it ("Không tải được"), never left blank, because a blank cell reads as zero.
- A 403 or 404 page keeps the app shell, so keyboard and screen reader users can still navigate away; its title is the page's h1.

## Extending

- **Without JavaScript.** The sidebar drawer on phones opens with the menu link `href="#at-nav"` through `:target` and closes with `href="#"`. A dialog trigger links to its own route, which renders `<dialog open>` in the page flow with a "Quay lại" link. Toasts become an `at-alert` rendered by the server after a redirect. A table's bulk bar and column toggles are `data-at-js-only`; selection still submits with the form.
- **Offline or a failed request.** Show a `warning` alert at the top of the affected area while the connection is down, and a `danger` alert in place of the widget whose request failed, with a retry link to the same URL. If the save is queued, say so ("sẽ lưu lại khi có mạng"); if not, keep the form and the "Lưu" button so people can try again.

<!-- example: offline -->

- **Missing permission.** A whole page people may not see renders [Result](/components/result/) with `at-result__code` 403, a title that names what they cannot see, and who can grant access. Inside a page, hide actions the role cannot take instead of disabling them without a reason; if the role can see that the action exists, keep it disabled with a hint that says why.

<!-- example: forbidden -->

- **Partial data.** Each widget handles its own failure: a stat shows "—" with "Không tải được" and a retry, a chart shows its `at-chart__empty` block, a table shows an alert in place of the rows. The rest of the page stays.

<!-- example: partial-data -->

- Do not invent an "offline mode" banner component, custom disabled styles or skeletons that never resolve: the existing alert, error page, empty state and `data-at-js-only` cover these cases.
