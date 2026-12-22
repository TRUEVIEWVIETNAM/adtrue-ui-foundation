## Intent

Most AdTRUE work happens in lists: screens, campaigns, playlists, media, companies. People scan them, narrow them down, compare numbers, select several rows and act on them, or open one. A list page that always has the same parts in the same order lets people do this without reading the layout first, on a 1440px monitor or a phone in a shopping mall.

## Anatomy

Top to bottom, inside `at-stack at-stack--gap-4`:

1. **Page header** with the title, a one-line count ("43 màn hình · 39 đang online") and at most one primary action ("Thêm màn hình").
2. **Filter row**: [Search](/components/search/) first, then labelled `at-select` or `at-multiselect` filters in `at-field`, in `at-stack at-stack--row at-stack--wrap at-stack--align-end`. Filters are a GET form, so the URL holds them. A select field in the row stops at 16rem, so a long option (a company name) does not stretch it.
3. **Table** ([Table](/components/table/)) in `at-table-wrap` with `data-at-table`: bulk bar (`at-table__bulk`), select column (`at-table__select`), sortable headers (`at-table__sort`, `aria-sort`), numbers right-aligned (`at-table__num`), row actions last (`at-table__actions`).
4. **Pagination** ([Pagination](/components/pagination/)) under the table, aligned right (the default), keeping the current filters in every link. The page already leaves room for the assistant button (`at-chat__launcher`). Only when a third-party floating button (a support widget) sits in the bottom-right corner, use `at-pagination--start` so the page buttons stay clear of it.

When nothing matches, the table is replaced by an empty state with a way out (see [Empty states](/ui-patterns/empty-states/)).

## Rules

- **Give every `td` a `data-label` with its column name.** Below 768px rows turn into labelled cards; without `data-label` the values lose their meaning.
- **Put filters in a GET form above the table, search first.** The URL then holds the view, so it can be shared, bookmarked and paged without losing the filter, and it works without JavaScript.
- **Make sortable headers links (`?sort=…`) with `aria-sort` on the `th`.** The server sorts, with or without JavaScript (the right result when the table is paged), and screen readers announce the current order. Only when every row is on the page, add `data-at-sort="client"` to `at-table-wrap` to sort in place (`clientSort` on `DataTable`); a framework that owns the rows uses `data-at-sort="external"` and listens for `at:sort`.
- **Right-align numbers with `at-table__num` and format them `1.234.567`.** Aligned digits can be compared down a column at a glance.
- **Show status as `at-status` (dot plus text) or a light badge, never by colouring the row.** Coloured rows fight each other and say nothing to people who cannot see the colour.
- **Keep row actions quiet: a text link for the main one, a dropdown menu for the rest.** Filled buttons repeated on every row drown the page's primary action.
- **Show bulk actions only while rows are selected, in the bulk bar.** Actions on nothing are confusing, and the bar tells people how many rows they are about to change.
- **Use a table for records with several comparable attributes; use `at-list` for short lists without columns and a media grid for visual records.** The shape of the data decides the layout, not habit.

## Do and don't

The filter row lines up its bottom edges with `at-stack--align-end`, so the unlabelled search sits level with the labelled selects.

<!-- example: filter-row -->

Rows have an `id`, every cell has `data-label`, the sorted column has `aria-sort="descending"`, status is a dot with text, and the only row action is a link.

<!-- example: table -->

Every page link repeats the filter (`?status=online&page=…`), so moving between pages keeps the view.

<!-- example: pagination -->

<!-- example: no-data-label -->

<!-- example: row-filled-buttons -->

### Table, list or grid

| Data | Use | Why |
|---|---|---|
| Many records with several attributes people compare or sort (screens, campaigns) | `at-table` | Columns let the eye compare one attribute down many rows. |
| A short list (under about 10 items) with a title, one line of meta and an action (playlists of one screen) | `at-list` | No column headers to read, and it fits narrow places like a card or a side panel. |
| Visual records where the picture is how people recognise them (videos, banners) | Media grid: `at-grid` of `at-media` | A thumbnail is recognised faster than a file name. |

<!-- example: short-list -->

<!-- example: media-grid -->

## Accessibility

- The table has a `caption` (visually hidden with `at-sr-only` when the page header already says it); every `th` has `scope`.
- Row checkboxes have an `aria-label` naming the row ("Chọn Vincom Bà Triệu · LED 01"); the header checkbox says "Chọn tất cả".
- The actions column header is empty to the eye but carries hidden text ("Thao tác").
- Without JavaScript, selection checkboxes submit with the form and sort headers are links; the bulk bar and column toggles are marked `data-at-js-only` and stay hidden.
- Status is always text, the dot is `aria-hidden`.

## Extending

### Showing data over time

| People need to see… | Use |
|---|---|
| a long list to filter and sort (campaigns, logs) | [Table](/components/table/) |
| campaigns or playback by day across a month | [Event calendar](/components/event-calendar/) |
| playback by hour within a day | [Schedule](/components/schedule/) |
| a sequence of events in order (change history) | [Timeline](/components/timeline/) |

- **Picking one of a few options compared by several columns (service plans, screen setups): use `at-table--choice` (Structured list).** Each row starts with a radio named after the row and a click anywhere on the row picks it; up to about 10 rows, beyond that use a normal table with bulk selection.
- **A list inside a card with a title and actions: put `at-list` right inside `at-card--flush` (Contained list).** The card title names the list (`aria-labelledby`); with `--at-list-max-height` the list scrolls while the title stays.

- **A column type the foundation lacks** (a thumbnail, a progress per row): put the existing component in the cell (`at-media` at small size, `at-progress`) and keep `data-label`. Do not add a new cell class.
- **Many row actions**: keep the most used as a text link and put the rest in an `at-menu` (dropdown menu) with `role="menuitem"` items; destructive items use `at-menu__item--danger` and open a confirm.
- **Wide tables**: hide less used columns by default with the column toggles in `at-table__toolbar`, rather than letting the table scroll sideways on desktop. Use `at-table--no-stack` only for tables that must stay a grid on phones (a small schedule), and then let `at-table-wrap` scroll.
- **Infinite lists**: AdTRUE uses pagination, not infinite scroll, because people need to come back to "page 3" and reach the footer. If a feed truly needs it, add a "Tải thêm" `at-btn` under the list instead of loading on scroll.
- **Dense dashboards**: use `at-table--compact` inside `at-card at-card--flush`; do not shrink text below 14px.
- Do not build a separate card layout for phones, colour whole rows or cells, or invent a sticky action column. The table already stacks into cards, and status has its own components.
