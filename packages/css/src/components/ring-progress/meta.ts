import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "ring-progress",
  "title": {
    "vi": "Tiến độ vòng",
    "en": "Ring progress"
  },
  "summary": {
    "vi": "Tiến độ dạng vòng tròn, có nhãn ở giữa.",
    "en": "Circular progress with a label in the middle."
  },
  "use": {
    "vi": [
      "Tỷ lệ hoàn thành trong thẻ thống kê"
    ],
    "en": [
      "Completion rate in a stat card"
    ]
  },
  "avoid": {
    "vi": [
      "Tiến độ đang chạy của một thao tác (dùng progress)"
    ],
    "en": [
      "A running operation (use progress)"
    ]
  },
  "root": "at-ring-progress",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Vòng tiến độ có số ở giữa cho tỉ lệ lấp đầy; gần Progress type circle của Ant.", "en": "A progress ring with a figure inside for fill rates; close to Ant's Progress type circle." } },
  "mantine": "core/ring-progress",
  "group": "feedback",
  "noJs": "Fully static SVG; the geometry comes from ringPath() in @adtrue/js.",
  "a11y": [
    "role=\"progressbar\" with aria-valuenow / min / max and aria-label."
  ],
  "elements": [
    "track",
    "value",
    "label"
  ],
  "aria": [
    {
      "selector": ".at-ring-progress",
      "requires": [
        "role",
        "aria-valuenow",
        "aria-label|aria-labelledby"
      ],
      "message": "ring progress needs role=progressbar, aria-valuenow and a name"
    }
  ],
  "modifiers": [
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "gray"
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
