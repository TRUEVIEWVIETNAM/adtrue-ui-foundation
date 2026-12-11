---
components: [app-shell, page-header, stat-strip, chart, card, table, status-dot, button, stack]
---
# Pattern: dashboard (overview)

## Use when

- The landing page after sign-in: the few numbers that matter, one trend, and what needs attention now.
- Not for watching a network of screens or devices live (status tiles, heatmap, today's schedule): use [operations-dashboard.md](./operations-dashboard.md).

## Structure

The order follows the approved mockup E. Inside `<main>`:

1. `at-page-header`: "Tổng quan", the data timestamp as description, one secondary action (e.g. "Xem báo cáo").
2. `at-stack at-stack--gap-6` (blocks `--at-space-6` apart):
   1. `at-stats` with 3–4 items. A delta is text (`at-stats__delta--up` / `--down`), never a colored tile. A rate against a target may show as an `at-ring-progress` in a card; a light `at-theme-icon` may mark the kind of a card (never a filled one for decoration).
   2. One `at-chart at-card` with the main trend. Set the canvas ratio with `style="--at-chart-ratio: 3 / 1"` on wide layouts.
   3. An `at-card` titled "… cần chú ý" holding an `at-table` of the records that need action, with `at-status` dots. A finished background job (sync, export) may show as an `at-notification` above the stats.

Charts: if you draw SVG yourself, do not use a scaled `viewBox` for text; it grows with the card. Draw bars and labels in percent units (`x="12.5%"`, `height="40%"`), with no viewBox, so axis text keeps its real size. Chart libraries that render at pixel size are fine; take series colors from `at-chart-series-1…8`.

## Skeleton

```html
<div class="at-stack at-stack--gap-6">
  <dl class="at-stats">
    <div class="at-stats__item"><dt class="at-stats__label">Màn hình online</dt><dd class="at-stats__value">39 <span class="at-stats__total">/ 43</span></dd><dd class="at-stats__delta at-stats__delta--down">−2 so với hôm qua</dd></div>
  </dl>
  <section class="at-chart at-card" aria-labelledby="dash-chart">
    <header class="at-chart__header"><h2 class="at-chart__title" id="dash-chart">Lượt phát theo ngày</h2><span class="at-chart__meta">7 ngày qua</span></header>
    <div class="at-chart__canvas" style="--at-chart-ratio: 3 / 1" role="img" aria-label="Biểu đồ cột lượt phát 7 ngày qua"><!-- svg in percent units --></div>
  </section>
  <section class="at-card" aria-labelledby="dash-attention">
    <header class="at-card__header"><h2 class="at-card__title" id="dash-attention">Màn hình cần chú ý</h2></header>
    <!-- at-table -->
  </section>
</div>
```

## Mistakes

- MUST NOT fill stat tiles or cards with brand or status colors.
- MUST NOT add more than one chart above the attention table; extra analysis belongs on the report page.
