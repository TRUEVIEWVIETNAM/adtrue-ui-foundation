import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "date-range-picker",
  "group": "input",
  "title": {
    "vi": "Chọn khoảng ngày",
    "en": "Date range picker"
  },
  "summary": {
    "vi": "Chọn ngày bắt đầu và kết thúc, có mốc nhanh (Hôm nay, 7 ngày, 30 ngày, Tháng này).",
    "en": "Pick start and end dates with presets (Today, 7 days, 30 days, This month)."
  },
  "use": {
    "vi": [
      "Lọc báo cáo theo khoảng thời gian"
    ],
    "en": [
      "Filter reports by period"
    ]
  },
  "avoid": {
    "vi": [
      "Một ngày (dùng date-picker)"
    ],
    "en": [
      "A single date (use date-picker)"
    ]
  },
  "root": "at-daterange",
  "mantine": "dates/date-picker-input",
  "a11y": [
    "Two calendars on desktop, one under 768px; presets are buttons."
  ],
  "elements": [
    "legend",
    "label",
    "from",
    "to",
    "toggle",
    "popover",
    "presets",
    "preset",
    "calendars"
  ],
  "aria": [],
  "behavior": "daterange",
  "noJs": "Two <input type=\"date\"> fields (from, to).",
  "modifiers": [],
  "states": [],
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
