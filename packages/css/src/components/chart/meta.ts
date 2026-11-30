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
      "Tự chọn màu cho series (dùng at-chart-series-n)"
    ],
    "en": [
      "Picking series colors by hand (use at-chart-series-n)"
    ]
  },
  "root": "at-chart",
  "elements": [
    "header",
    "title",
    "meta",
    "canvas",
    "axis",
    "legend",
    "legend-item",
    "swatch",
    "empty"
  ],
  "extraClasses": [
    "at-chart-series-1",
    "at-chart-series-2",
    "at-chart-series-3",
    "at-chart-series-4",
    "at-chart-series-5",
    "at-chart-series-6",
    "at-chart-series-7",
    "at-chart-series-8"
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
  "noJs": "Fully static; a chart library (M4) draws into __canvas and reads --series-color from at-chart-series-n.",
  "a11y": [
    "Give the canvas role=\"img\" and an aria-label that states the key takeaway, or add a visually hidden data table."
  ],
  "mistakes": [
    {
      "bad": "fill=\"#5b3cc4\"",
      "good": "class=\"at-chart-series-1\" (fill: var(--series-color))",
      "why": "Series colors must follow light/dark tokens."
    }
  ],
  "modifiers": [],
  "states": [],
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
    }
  ]
});
