---
components: [app-shell, page-header, stat-strip, chart, schedule, card, table, status-dot, badge, stack, grid]
---
# Pattern: operations dashboard (signage network)

## Use when

- An operator watches a network of screens or devices today: which are offline, what plays when, where playback is heavy.
- Not for the sign-in landing page with a single trend: that is [dashboard.md](./dashboard.md).

## Structure

Inside `<main>`:

1. `at-page-header`: "Vận hành", the data timestamp as description ("Cập nhật 09:42"), one secondary action (e.g. "Làm mới"). No auto-refresh that moves focus or scroll.
2. `at-stack at-stack--gap-6` (blocks `--at-space-6` apart):
   1. `at-stats` with 3–4 counts: online / total, offline, pending approval, plays today. Counts are text; deltas use `at-stats__delta--up` / `--down`.
   2. `at-chart at-chart--tiles at-card`: one tile per screen, a link to its detail page, coloured by `at-chart-status-success | warning | danger`, an `aria-label` "<name>: <state>" and a legend that names every status. Over about 200 screens, group tiles by site (one card per site) or switch to the attention table.
   3. `at-grid` with two columns from `--at-breakpoint-lg` (one column below), gap `--at-space-6`:
      - `at-chart at-chart--heatmap at-card`: plays by day × hour (7 × 24), `aria-hidden` grid plus a table inside `div.at-sr-only`, a 5-step legend.
      - `at-card` holding an `at-schedule` for today: one lane per screen or playlist (at most 8 lanes; link to the full schedule page for more), blocks with `data-series`, pending blocks as `at-schedule__block--pending`, gaps as `--gap`.
   4. An `at-card` "Màn hình cần chú ý" with an `at-table` of offline or warning screens (name, site, last seen, `at-status`), newest problem first.

Colours: tiles and status dots use the status tokens; heatmap levels use the primary steps; schedule blocks use chart series. Do not reuse a status colour for a series on the same page.

## Skeleton

```html
<div class="at-stack at-stack--gap-6">
  <dl class="at-stats">
    <div class="at-stats__item"><dt class="at-stats__label">Màn hình online</dt><dd class="at-stats__value">39 <span class="at-stats__total">/ 43</span></dd></div>
    <div class="at-stats__item"><dt class="at-stats__label">Chờ duyệt</dt><dd class="at-stats__value">5</dd></div>
  </dl>
  <section class="at-chart at-chart--tiles at-card" aria-labelledby="ops-tiles">
    <header class="at-chart__header"><h2 class="at-chart__title" id="ops-tiles">Trạng thái màn hình</h2></header>
    <div class="at-chart__cells"><a class="at-chart__cell at-chart-status-danger" href="/screens/5" aria-label="LCD 05: Ngoại tuyến"></a></div>
    <ul class="at-chart__legend" aria-label="Chú thích"><li class="at-chart__legend-item at-chart-status-danger"><span class="at-chart__swatch" aria-hidden="true"></span>Ngoại tuyến</li></ul>
  </section>
  <div class="at-grid at-grid--cols-2">
    <section class="at-chart at-chart--heatmap at-card" aria-labelledby="ops-heat">
      <header class="at-chart__header"><h2 class="at-chart__title" id="ops-heat">Lượt phát theo giờ</h2></header>
      <div class="at-chart__cells" style="--at-chart-cols: 24" aria-hidden="true"><!-- axis labels and span.at-chart__cell[data-level] --></div>
      <div class="at-sr-only"><table><caption>Lượt phát theo giờ</caption><tbody><tr><th scope="row">T2</th><td>40</td></tr></tbody></table></div>
    </section>
    <section class="at-card" aria-labelledby="ops-sched">
      <header class="at-card__header"><h2 class="at-card__title" id="ops-sched">Lịch phát hôm nay</h2></header>
      <div class="at-schedule" data-ticks="3" role="region" aria-label="Lịch phát hôm nay" tabindex="0">
        <div class="at-schedule__lane"><span class="at-schedule__label" id="ops-l1">LED 01</span><ul class="at-schedule__track" aria-labelledby="ops-l1"><li class="at-schedule__block" data-series="1" style="--at-start: 480; --at-end: 720"><span class="at-schedule__time">08:00–12:00</span><span class="at-schedule__name">Khuyến mãi Tết</span></li></ul></div>
      </div>
    </section>
  </div>
</div>
```

## Mistakes

- MUST NOT colour tiles with series colours or draw state by colour alone: every tile has an `aria-label` and the legend names each status.
- MUST NOT give each heatmap cell an `aria-label`: 168 cells read one by one help nobody; the hidden table carries the numbers.
- MUST NOT draw schedule stripes or hour ticks with gradients: use `at-schedule__block--pending` and `data-ticks`.
