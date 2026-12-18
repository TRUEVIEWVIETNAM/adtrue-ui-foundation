import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "metric",
  "title": {
    "vi": "Chỉ số",
    "en": "Metric"
  },
  "summary": {
    "vi": "Một con số lớn kèm nhãn, tổng và mức thay đổi, đặt trong thân thẻ.",
    "en": "One large figure with its label, total and change, placed in a card body."
  },
  "use": {
    "vi": [
      "Con số chính của một thẻ dashboard hoặc đầu biểu đồ (tổng lượt phát, doanh thu)",
      "Số rất lớn (40px) với at-metric--display"
    ],
    "en": [
      "The main figure of a dashboard card or a chart header (total plays, revenue)",
      "A very large figure (40px) with at-metric--display"
    ]
  },
  "avoid": {
    "vi": [
      "Một hàng nhiều con số chung một khung (dùng at-stats)"
    ],
    "en": [
      "A row of several figures sharing one frame (use stat-strip)"
    ]
  },
  "root": "at-metric",
  "refs": { "ant": "Statistic", "carbon": "—" },
  "group": "data",
  "noJs": "Fully static.",
  "a11y": [
    "Keep the label before the value in the markup, so screen readers read what the number is before the number.",
    "A change shown in colour also says its direction in words or a sign (+8%, -1.3 points)."
  ],
  "elements": [
    "label",
    "value",
    "total",
    "delta",
    "hint"
  ],
  "aria": [],
  "modifiers": [
    "display"
  ],
  "extraClasses": [
    "at-metric__delta--up",
    "at-metric__delta--down"
  ],
  "requiredStates": ["empty", "skeleton", "error"],
  "states": [
    { "id": "empty", "attr": "at-empty", "meaning": "No data: at-empty in the card body, in place of at-metric" },
    { "id": "skeleton", "attr": "at-skeleton", "meaning": "Loading: a bar for the label and a block the height of the value, in the card body" },
    { "id": "error", "attr": "at-alert", "meaning": "Load failed: a danger at-alert with a Retry button in at-alert__body, in the card body, in place of at-metric" }
  ],
  "parents": [],
  "mistakes": [
    {
      "bad": "<dl class=\"at-stats\"> with one item inside a padded at-card__body",
      "good": "<div class=\"at-metric\"> inside at-card__body",
      "why": "at-stats draws its own frame, so inside a card it shows a double border; at-metric draws none."
    }
  ],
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
        "vi": "Tăng, giảm, có tổng",
        "en": "Up, down, with a total"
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
      "id": "link",
      "title": {
        "vi": "Thẻ bấm được, có ghi chú",
        "en": "Clickable metric with a note"
      },
      "file": "link.html"
    }
  ]
});
