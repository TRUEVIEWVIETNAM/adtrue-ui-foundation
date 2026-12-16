import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "timeline",
  "group": "data",
  "title": {
    "vi": "Dòng thời gian",
    "en": "Timeline"
  },
  "summary": {
    "vi": "Các sự kiện theo thời gian, có chấm trạng thái.",
    "en": "Events in time order with status dots."
  },
  "use": {
    "vi": [
      "Nhật ký hoạt động của một màn hình"
    ],
    "en": [
      "Activity log of one screen"
    ]
  },
  "avoid": {
    "vi": [
      "Bảng nhật ký dài, cần lọc (dùng table)"
    ],
    "en": [
      "Long filterable logs (use table)"
    ]
  },
  "root": "at-timeline",
  "mantine": "core/timeline",
  "noJs": "Fully static.",
  "a11y": [
    "An ordered list; times use <time datetime>."
  ],
  "elements": [
    "item",
    "dot",
    "body",
    "title",
    "time"
  ],
  "extraClasses": [
    "at-timeline__item--success",
    "at-timeline__item--warning",
    "at-timeline__item--danger",
    "at-timeline__item--info"
  ],
  "modifiers": [],
  "requiredStates": ["empty", "skeleton", "error"],
  "states": [],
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
