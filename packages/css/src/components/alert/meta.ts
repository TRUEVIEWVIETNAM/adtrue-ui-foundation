import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "alert",
  "group": "feedback",
  "title": {
    "vi": "Thông báo",
    "en": "Alert"
  },
  "summary": {
    "vi": "Thông báo trong trang: nền nhạt, chữ đậm màu trạng thái, viền trái 3px.",
    "en": "In-page message: subtle background, status text color, 3px left border."
  },
  "use": {
    "vi": [
      "Kết quả thao tác, cảnh báo cần chú ý trong trang"
    ],
    "en": [
      "Results of an action, warnings within a page"
    ]
  },
  "avoid": {
    "vi": [
      "Thông báo tạm thời (dùng toast)"
    ],
    "en": [
      "Transient notices (use toast)"
    ]
  },
  "root": "at-alert",
  "refs": { "ant": "Alert", "carbon": "Notification" },
  "mantine": "core/alert",
  "noJs": "The close control is a form/link handled by the server.",
  "a11y": [
    "role=\"status\" for info and success, role=\"alert\" for warning and danger.",
    "A one-line message is the title alone (at-alert__title, no at-alert__text).",
    "After a redirect (POST → GET ?saved=1) the alert is part of the page on load: put it right under the page header, above the content, so it is the first thing read; no focus move is needed."
  ],
  "modifiers": [
    "success",
    "warning",
    "danger",
    "info",
    "banner",
    "filled",
    "outline",
    "primary",
    "gray"
  ],
  "elements": [
    "body",
    "title",
    "text",
    "dismiss"
  ],
  "aria": [
    {
      "selector": ".at-alert",
      "requires": [
        "role"
      ],
      "message": "alert needs role=status (info/success) or role=alert (warning/danger)"
    }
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
