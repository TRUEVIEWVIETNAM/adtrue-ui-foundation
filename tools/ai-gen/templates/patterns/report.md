---
components: [app-shell, page-header, dropdown-menu, date-range-picker, stat-strip, chart, card, table]
---
# Pattern: report

## Use when

- Numbers over a chosen period with breakdowns and export.

## Structure

1. `at-page-header` with an "Xuất file" `at-menu` (CSV, Excel) aligned to the end.
2. `at-stack at-stack--gap-6` (`--at-space-6` between blocks):
   1. `at-daterange` for the period (the first control on the page).
   2. `at-stats` for totals of the period.
   3. `at-chart at-card` for the trend (see the dashboard pattern for drawing charts).
   4. `at-card` + `at-table` for the breakdown (numbers right-aligned with `at-table__num`).

## Skeleton

```html
<fieldset class="at-daterange" data-at-daterange>
  <legend class="at-daterange__legend">Khoảng ngày</legend>
  <label class="at-daterange__label" for="rp-from">Từ</label>
  <input class="at-input at-daterange__from" id="rp-from" type="date" name="from" value="2026-11-24">
  <label class="at-daterange__label" for="rp-to">Đến</label>
  <input class="at-input at-daterange__to" id="rp-to" type="date" name="to" value="2026-11-30">
</fieldset>
```

## Mistakes

- MUST NOT format numbers by hand inconsistently; use vi-VN grouping ("8.420", "48,9%").
- MUST NOT export through an icon-only button; the menu names each format.
