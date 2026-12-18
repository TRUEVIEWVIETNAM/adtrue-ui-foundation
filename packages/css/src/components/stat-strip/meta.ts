import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "stat-strip",
  "group": "data",
  "title": {
    "vi": "Dải số liệu",
    "en": "Stat strip"
  },
  "summary": {
    "vi": "Các chỉ số chính trong một khung, ngăn bằng đường kẻ mảnh (mockup E).",
    "en": "Key figures in one frame separated by thin lines (mockup E)."
  },
  "use": {
    "vi": [
      "Chỉ số tổng quan đầu dashboard"
    ],
    "en": [
      "Headline metrics at the top of a dashboard"
    ]
  },
  "avoid": {
    "vi": [
      "Thẻ số liệu tô màu riêng từng ô",
      "Trong thân at-card thường (dải tự vẽ khung, ra viền đôi); trong thẻ thì dùng at-card--flush, dải sẽ bỏ khung; một con số lớn trong thẻ thì dùng at-metric"
    ],
    "en": [
      "Separately colored stat tiles",
      "Inside a padded at-card body (the strip draws its own frame: double border); in a card use at-card--flush and the strip drops its frame; for one large figure in a card use metric"
    ]
  },
  "root": "at-stats",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Một hàng chỉ số tổng quan chung một khung, ngăn bằng đường kẻ; một số trong thẻ dùng Metric (Ant Statistic).", "en": "A row of headline figures in one frame, split by thin rules; one figure in a card uses Metric (Ant Statistic)." } },
  "mantine": "core/paper",
  "noJs": "Fully static.",
  "a11y": [
    "A <dl>: label in <dt>, value and change in <dd>."
  ],
  "elements": [
    "item",
    "label",
    "value",
    "total",
    "delta"
  ],
  "modifiers": [],
  "extraClasses": [
    "at-stats__delta--up",
    "at-stats__delta--down"
  ],
  "requiredStates": ["empty", "skeleton", "error"],
  "states": [
    { "id": "empty", "attr": "at-empty", "meaning": "No data: at-empty in place of the whole at-stats" },
    { "id": "skeleton", "attr": "at-skeleton", "meaning": "Loading: aria-busy on at-stats; labels stay, at-skeleton in each value and delta (same height)" },
    { "id": "error", "attr": "at-alert", "meaning": "Load failed: a danger at-alert with a Retry button in at-alert__body, in place of the whole at-stats" }
  ],
  "aria": [],
  "parents": [],
  "mistakes": [],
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
