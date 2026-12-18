import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "progress",
  "group": "feedback",
  "title": {
    "vi": "Thanh tiến độ",
    "en": "Progress"
  },
  "summary": {
    "vi": "Thanh 6px cho biết phần trăm đã xong.",
    "en": "A 6px bar showing percentage complete."
  },
  "use": {
    "vi": [
      "Tải lên, đồng bộ, dung lượng đã dùng"
    ],
    "en": [
      "Uploads, sync, storage used"
    ]
  },
  "avoid": {
    "vi": [
      "Chờ không biết bao lâu (dùng spinner)"
    ],
    "en": [
      "Unknown waits (use spinner)"
    ]
  },
  "root": "at-progress",
  "refs": { "ant": "Progress", "carbon": "Progress bar" },
  "mantine": "core/progress",
  "noJs": "Fully static.",
  "a11y": [
    "role=\"progressbar\" with aria-valuenow/min/max; set the width with style=\"--at-progress: 40%\"."
  ],
  "freeElements": ["label"],
  "elements": [
    "bar",
    "label"
  ],
  "aria": [
    {
      "selector": ".at-progress",
      "requires": [
        "role",
        "aria-valuenow",
        "aria-valuemin",
        "aria-valuemax",
        "aria-label|aria-labelledby"
      ],
      "message": "progress needs role=progressbar, values and a name"
    }
  ],
  "modifiers": [
    "success",
    "warning",
    "danger",
    "info"
  ],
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
