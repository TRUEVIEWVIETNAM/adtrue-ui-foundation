---
components: [app-shell, page-header, search, select, multi-select, form-field, table, status-dot, checkbox, pagination, button, stack]
---
# Pattern: list page

## Use when

- The page shows many records of one kind (screens, playlists, media) that people filter, sort, select and open.
- Use the media variant (`at-grid--dense` of `at-media` tiles) when the records are visual (images, videos).

## Structure

Inside `<main class="at-shell__main">`, top to bottom:

1. `at-page-header`: title (h1), a one-line count ("43 màn hình · 39 đang online"), and the primary action ("Thêm …", `at-btn--filled`, at most one).
2. A `at-stack at-stack--gap-4` holding the rest, so blocks are `--at-space-4` apart:
   1. Filter row: `at-stack at-stack--row at-stack--wrap at-stack--align-end at-stack--gap-3` (gap `--at-space-3`) with `at-search` first, then at most two labelled `at-select` / `at-multiselect` in `at-field` (the most used filters). The rest go behind a "Bộ lọc khác" button whose label counts the ones set ("Bộ lọc khác (2)"): an `at-popover` for up to four fields, an `at-drawer` from five (a `form` with the fields in `at-drawer__body` and "Xoá lọc" / "Áp dụng" in `at-drawer__footer`, which stays in view while the body scrolls). Neither opens by itself when the page loads filtered. `at-stack--align-end` lines up the bottom edges, so the unlabelled search sits level with the labelled controls.
   2. `at-table-wrap` with `data-at-table`: toolbar (column toggles), bulk bar (`at-table__bulk`, `hidden data-at-js-only`), then the `at-table` with a visually hidden `<caption>`.
   3. `at-pagination` under the table.

When the table sits inside a card (a block on a dashboard or detail page), use `at-card at-card--flush` and put the `at-table-wrap` directly inside it.

Rows MUST carry an `id` (or `data-id`) so selection events report which rows are selected. Every `<td>` MUST have `data-label`: tables become labelled cards on phones.

## Skeleton

```html
<div class="at-page-header">
  <div class="at-page-header__main"><h1 class="at-page-header__title">Màn hình</h1><p class="at-page-header__description">43 màn hình</p></div>
  <div class="at-page-header__actions"><a class="at-btn at-btn--filled" href="new">Thêm màn hình</a></div>
</div>
<div class="at-stack at-stack--gap-4">
  <div class="at-stack at-stack--row at-stack--wrap at-stack--align-end at-stack--gap-3">
    <!-- at-search, then filters in at-field -->
  </div>
  <div class="at-table-wrap" data-at-table>
    <table class="at-table">
      <caption class="at-sr-only">Danh sách màn hình</caption>
      <thead><tr><th scope="col">Màn hình</th><th scope="col">Trạng thái</th></tr></thead>
      <tbody><tr id="scr-1"><td data-label="Màn hình"><a href="detail">LED 01</a></td><td data-label="Trạng thái"><span class="at-status at-status--success"><span class="at-status__dot" aria-hidden="true"></span><span class="at-status__text">Online</span></span></td></tr></tbody>
    </table>
  </div>
  <nav class="at-pagination" aria-label="Phân trang"><!-- prev, pages, summary, next --></nav>
</div>
```

### Filters in a drawer

```html
<button class="at-btn" type="button" data-at-dialog-open="flt" aria-haspopup="dialog">Bộ lọc khác <span class="at-badge at-badge--primary">2</span></button>
<dialog class="at-drawer" id="flt" aria-labelledby="flt-t">
  <form method="get">
    <header class="at-drawer__header"><h2 class="at-drawer__title" id="flt-t">Bộ lọc khác</h2></header>
    <div class="at-drawer__body"><div class="at-stack at-stack--gap-4"><!-- at-field … --></div></div>
    <footer class="at-drawer__footer"><a class="at-btn" href="?">Xoá lọc</a><button class="at-btn at-btn--filled" type="submit">Áp dụng</button></footer>
  </form>
</dialog>
```

## Mistakes

- MUST NOT color whole rows or cells by status; use `at-status` (dot + text) or a light `at-badge`.
- Quick filters with a few short options may be `at-chip` checkboxes in `at-chip__group` (they submit with the filter form); long option lists stay a `select` / `multi-select`.
- MUST NOT build a custom filter bar or card list for phones; the table stacks itself.
- MUST NOT line up more than the search and two filters in the row (six fields wrap to two or three lines on a laptop): move the rest behind "Bộ lọc khác (n)".
- MUST NOT put more than one primary button on the page.
