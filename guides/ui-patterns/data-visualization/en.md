## Intent

AdTRUE screens are full of numbers: plays, screens online, budget, reach. A visual is worth adding only when it shows something the numbers alone hide, such as a trend, a comparison or a share of a whole. Otherwise a written number or a table is faster to read, easier to copy and accessible by default.

| Question people ask | Use | Component |
|---|---|---|
| "How much right now?" (3 to 5 key figures) | Written numbers with their change | Stat strip (`at-stats`) |
| "How far along / how much is used?" (one ratio with a limit) | Ring progress with the percentage written in it | `at-ring-progress` |
| "How did it change over time?", "Which is bigger?" | A chart, plus its numbers | `at-chart` |
| "What exactly is the value for each item?" | A table | `at-table` |
| One number | The number, written out | Text, or one stat |

<!-- example: ring-progress -->

## Anatomy

An `at-chart` is a card with:

- `at-chart__header`: the title (`at-chart__title`, an h2 or h3 that says what is measured) and the period or unit (`at-chart__meta`, for example "30/11/2026 – 04/12/2026");
- `at-chart__canvas`: the drawing, with `role="img"` and an `aria-label` that states the takeaway;
- `at-chart__legend`: one item per series, each with a swatch and a name;
- the numbers: a data table under the chart (here behind "Xem bảng số liệu") or in the page next to it.

Series colours come from `at-chart-series-1` to `at-chart-series-8`, which read the `--at-color-chart-1` to `--at-color-chart-8` tokens; a chart library takes the colour from the `--series-color` variable set by those classes. For charts drawn in the browser use `adtrue-chart.js`, which ships with AdTRUE UI: Chart.js with these colours, the AdTRUE font and vi-VN numbers, recoloured when light / dark changes (`AdtrueChart.create(canvas, config)`; with a bundler, `@adtrue/js/chart`). The look and a crisp 500ms load animation (disabled under `prefers-reduced-motion` or `options: { animation: false }`) are built in: rounded bars with gaps, no vertical grid, thin lines without points, a rounded tooltip. Data that is a status (done / warning / failed) is coloured with `atColor: "success" | "warning" | "danger" | "info"` on the dataset and `at-chart-status-success`, `at-chart-status-warning`, `at-chart-status-danger`, `at-chart-status-info` in the legend, never with series colours. A time axis is `scales: { x: { type: "time" } }` with `{ x: epoch ms, y }` data, no date library needed; an area under a line is `fill: "origin"`. For colours in other code use `AdtrueChart.color("danger")`, `AdtrueChart.series(n)` and `AdtrueChart.alpha(color, 0.16)`. Do not load another chart library.

## Rules

- **Prefer a number or a table when there is nothing to compare.** A chart of one value adds ink and removes precision.
- **Always give the numbers too.** A chart summary in `aria-label` plus a table or written values serves screen readers, people who need exact values, and people who want to copy them.
- **Take series colours from the chart tokens, in order.** `at-chart-series-1`, `-2`, … are tested for contrast in light and dark themes and stay consistent across screens; hand-picked colours are not.
- **Never carry meaning by colour alone.** Name every series in the legend or next to the line, and write the status next to every dot, because about one man in twelve cannot tell red from green.
- **Use status colours only for status.** Green, amber and red mean good, warning and bad; using them as ordinary series colours makes a normal series look like an alarm.
- **Format numbers the Vietnamese way.** Thousands with a dot (1.234.567), decimals with a comma (4,2%), money as 45.600.000 ₫, dates as dd/mm/yyyy, so values match the rest of the product and are not misread.

## Do and don't

A few key numbers: written values, the total next to them, and the change in words.

<!-- example: stat-strip -->

A chart with a takeaway in its `aria-label`, a legend with names, and the exact numbers in a table.

<!-- example: chart-with-table -->

A chart canvas without `role` or summary: screen readers skip it entirely.

<!-- example: chart-no-summary -->

Coloured dots with no text: people who cannot see the colour, and screen readers, get nothing.

<!-- example: colour-only -->

A chart for one number: nothing to compare, and the value is harder to read than "45.120".

<!-- example: chart-for-one-number -->

## Accessibility

- The canvas has `role="img"` and an `aria-label` that states the takeaway ("cao nhất thứ Năm 9.000 lượt"), not "biểu đồ"; the SVG inside is `aria-hidden`.
- Provide the data as a table (visible, behind a `<details>`, or visually hidden with `at-sr-only`) whenever exact values matter.
- Stat strips are a `<dl>`: the label is the `<dt>`, the value and change are `<dd>`. Write the direction of a change in words ("+3 so với hôm qua"), not only with a colour or an arrow.
- Ring progress uses `role="progressbar"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and a name, and shows the percentage as text.
- Text in and around charts meets 4.5:1; marks and lines meet 3:1 against the surface. The chart tokens already do, in both themes.

## Extending

- **Line or area charts.** Draw into `at-chart__canvas` with the same series classes; for a line, set the stroke from the series colour. Label the last point of each line directly when there are more than two series, so people do not shuttle to the legend.
- **More than eight series.** Do not add colours: group the smallest into "Khác", or split into small multiples (several small charts with the same axes).
- **Comparison with a plan or target.** Show the target as its own series named "Kế hoạch", or as a value in `at-chart__meta`; do not draw it in a status colour.
- **Sparkline in a table or stat.** Keep it decorative (`aria-hidden`) next to the written number; the number carries the meaning.
- **No data.** Use `at-chart__empty` inside the chart card, with the title kept; see [Empty states](/ui-patterns/empty-states/).
- **Loading.** Keep the card and header; show a skeleton in the canvas area, never an empty axis.
- Do not invent chart colour classes, gradients, 3D effects or pie charts with many slices: the eight series tokens, flat marks and a table cover what AdTRUE reports need.
