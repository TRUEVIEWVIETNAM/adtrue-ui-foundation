import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "chart",
  "group": "data",
  "title": {
    "vi": "Khung biểu đồ",
    "en": "Chart frame"
  },
  "summary": {
    "vi": "Khung cho biểu đồ: tiêu đề, vùng vẽ, chú thích, trạng thái trống, và bảng màu series 1–8 từ token.",
    "en": "Frame for charts: title, canvas, legend, empty state and the series palette 1–8 from tokens."
  },
  "use": {
    "vi": [
      "Bọc mọi biểu đồ trong dashboard và báo cáo"
    ],
    "en": [
      "Wrap every chart in dashboards and reports"
    ]
  },
  "avoid": {
    "vi": [
      "Tự chọn màu cho series (dùng at-chart-series-n)",
      "Dùng màu series cho trạng thái Xong / Lỗi / Cảnh báo (dùng at-chart-status-*)"
    ],
    "en": [
      "Picking series colors by hand (use at-chart-series-n)",
      "Series colors for statuses such as done / failed / warning (use at-chart-status-*)"
    ]
  },
  "root": "at-chart",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Khung biểu đồ dùng Chart.js với màu và chữ của AdTRUE; Ant và Carbon để biểu đồ cho thư viện riêng (Ant Charts, Carbon Charts).", "en": "A chart frame on Chart.js with AdTRUE colors and type; Ant and Carbon keep charts in separate libraries (Ant Charts, Carbon Charts)." } },
  "elements": [
    "header",
    "title",
    "meta",
    "canvas",
    "grid",
    "axis",
    "legend",
    "legend-item",
    "swatch",
    "empty",
    "cells",
    "cell"
  ],
  "extraClasses": [
    "at-chart-series-1",
    "at-chart-series-2",
    "at-chart-series-3",
    "at-chart-series-4",
    "at-chart-series-5",
    "at-chart-series-6",
    "at-chart-series-7",
    "at-chart-series-8",
    "at-chart-status-success",
    "at-chart-status-warning",
    "at-chart-status-danger",
    "at-chart-status-info"
  ],
  "aria": [
    {
      "selector": ".at-chart__canvas",
      "requires": [
        "role",
        "aria-label|aria-labelledby"
      ],
      "message": "chart canvas needs role=img and a text summary (or a hidden data table)"
    }
  ],
  "noJs": "Without JavaScript the frame is static: draw simple charts as SVG inside __canvas with at-chart-series-n (fill: var(--series-color)). For drawn charts load adtrue-chart.js (Chart.js 4 with the AdTRUE theme, shipped in the dist) and put a <canvas> inside __canvas: AdtrueChart.create(canvas, { type: \"bar\", data: { labels, datasets: [{ label, data }] } }). Series colours (--at-color-chart-1…8), text, grid, tooltip, the Inter font and vi-VN numbers come from the tokens, and the chart recolours itself when light / dark changes; a colour you set on a dataset is kept. Charts animate smoothly on load (500ms easeOutQuart, disabled automatically under prefers-reduced-motion or options: { animation: false }). The look is built in (rounded gapped bars, no vertical grid, lines without points, rounded tooltip, one colour per doughnut slice); options you set win. Status data: atColor: \"success\" | \"warning\" | \"danger\" | \"info\" on the dataset (atColor: n for series n) and at-chart-status-* in the legend. Time axis: scales: { x: { type: \"time\" } } works without a date library (vi-VN labels). Area: fill: \"origin\" (16% of the series colour). Colours for other code: AdtrueChart.color(name), AdtrueChart.series(n), AdtrueChart.alpha(color, a). With a bundler: install chart.js and use createChart(Chart, canvas, config) from @adtrue/js/chart.",
  "a11y": [
    "Give the canvas role=\"img\" and an aria-label that states the key takeaway, or add a visually hidden data table.",
    "Heatmap (at-chart--heatmap): put aria-hidden=\"true\" on at-chart__cells (a title per cell helps the mouse) and add a table inside a div.at-sr-only (a table ignores the 1px width and would widen the page) with the numbers; 168 cells read one by one help nobody. Level 4 reaches 3:1 on the card and on level 0 in both modes; the steps between need the legend and the table.",
    "Tiles (at-chart--tiles): each cell is a link or button with an aria-label that says the item and its state (\"LCD 05: Ngoại tuyến\"); colour is never the only carrier, the legend names each status."
  ],
  "mistakes": [
    {
      "bad": "fill=\"#5b3cc4\"",
      "good": "class=\"at-chart-series-1\" (fill: var(--series-color))",
      "why": "Series colors must follow light/dark tokens."
    }
  ],
  "modifiers": [
    "heatmap",
    "tiles"
  ],
  "requiredStates": ["empty", "skeleton", "error"],
  "states": [
    { "id": "skeleton", "attr": "at-skeleton", "meaning": "Loading: aria-busy=\"true\" on the data region, at-skeleton in the shape of the data (a block the size of the canvas)" },
    { "id": "error", "attr": "at-alert", "meaning": "Load failed: a danger at-alert with a Retry button (at-btn--sm) in at-alert__body, in place of the data" },
    { "id": "empty", "attr": "at-empty", "meaning": "No data, or the filter left nothing: at-empty inside the data region" }
  ],
  "parents": [],
  "examples": [
    {
      "id": "basic",
      "title": {
        "vi": "Cơ bản",
        "en": "Basic"
      },
      "file": "basic.html"
    },
    {
      "id": "states",
      "title": {
        "vi": "Trạng thái",
        "en": "States"
      },
      "file": "states.html"
    },
    {
      "id": "longtext",
      "title": {
        "vi": "Chữ dài",
        "en": "Long text"
      },
      "file": "longtext.html",
      "longText": true
    },
    {
      "id": "heatmap",
      "title": {
        "vi": "Heatmap",
        "en": "Heatmap"
      },
      "file": "heatmap.html"
    },
    {
      "id": "tiles",
      "title": {
        "vi": "Ô trạng thái",
        "en": "Tiles"
      },
      "file": "tiles.html"
    }
  ]
});
