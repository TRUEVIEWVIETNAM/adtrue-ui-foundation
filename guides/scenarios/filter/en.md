## Intent

Filtering narrows a list by attributes the records already have: province, status, group, date. People filter to answer a question ("which screens in Hà Nội are online?") or to find a set to act on. The screen must show which filters are applied, how many records remain out of how many, and how to get back to everything.

Filter and [Search](/scenarios/search/) are different: filters pick from known values, search matches typed text. They often sit side by side in the same row, search first.

## Flow

1. The person opens a list. All records show; every filter reads "Tất cả".
2. They set one or more filters in the row above the table: a [Select](/components/select/) for a long list of values (province), [Chip](/components/chip/)s for two to five short values (status).
3. They press "Lọc", or, with JavaScript, the list updates as soon as a value changes.
4. The page states the result: "3 / 43 màn hình · Hà Nội · Online". The filters stay set and are reflected in the URL.
5. If nothing matches, an [Empty state](/components/empty-state/) repeats the filters and offers "Xoá bộ lọc".
6. "Xoá bộ lọc" returns every filter to "Tất cả" in one step.

## Rules

- **Label every filter.** After a value is chosen, the label is the only thing that says what dimension it filters.
- **Keep filters in the URL.** A filtered list can then be bookmarked, shared with a colleague and survives the back button.
- **Show the count and the applied filters in words.** People need to know whether a short list means few records or a narrow filter.
- **Always offer one action that clears every filter.** Undoing filters one by one is slow, and a forgotten filter makes data look missing.
- **Pick the control by the number of values.** Chips show every option at a glance for a handful of values; a long list in chips becomes a wall.
- **Never hide records without saying so.** A default filter (only active screens) must appear as a set filter, not as an invisible rule.

## Do and don't

<!-- example: labelled-filters -->

<!-- example: empty-with-way-out -->

<!-- example: unlabelled-select -->

<!-- example: dead-end-empty -->

## Accessibility

- The filter row is a `form` with `method="get"` and an `aria-label` ("Lọc màn hình"); it works without JavaScript and puts the filters in the URL.
- Chip groups are a `fieldset` (`at-chip__group`) with a `legend` (`at-chip__legend`), so each chip is read with its group name.
- The result line ("3 / 43 màn hình") has `role="status"` so the new count is announced when the list updates without a page load.
- The table `caption` (visually hidden) describes the filtered set, for example "Màn hình ở Hà Nội đang online".
- Status in the table is dot plus text ([Status dot](/components/status-dot/)), never colour alone.

## Extending

- **Many filters:** the row holds the search and at most two filters, the most used ones. The rest go behind a "Bộ lọc khác" button that says how many of them are set ("Bộ lọc khác (2)"): a [Popover](/components/popover/) for up to four fields, a [Drawer](/components/drawer/) from five, with "Xoá lọc" and "Áp dụng" in its footer (the drawer keeps the footer in view while its body scrolls). Neither opens by itself when the page loads filtered.
- **Several values of one attribute:** a [Multi-select](/components/multi-select/) for long lists, checkbox chips for short ones. Both submit as repeated parameters.
- **Date filters:** a [Date range picker](/components/date-range-picker/) with presets ("7 ngày qua"), dates shown as `dd/mm/yyyy`.
- **Applied-filter summary:** a plain sentence or light [Badge](/components/badge/)s next to the count; do not build removable filter pills with custom classes. If removing a single filter matters, each badge can sit in a link that drops that one parameter.
- **Saved views** ("Màn hình lỗi ở miền Bắc") are links to a filtered URL; list them in a [Quick filter](/components/quick-filter/) or a menu.

Do not invent a filter bar component, a coloured "active filter" style or a sidebar of checkboxes. The row is `at-stack at-stack--row at-stack--wrap at-stack--align-end at-stack--gap-3`, as in [Data tables & lists](/ui-patterns/data-tables/).

## AdTRUE example

Screens filtered by province ("Hà Nội") and online status. The result line states the count and the filters, the table shows status as dot plus text, and "Xoá bộ lọc" brings back all 43 screens.

<!-- example: screens-filtered -->
