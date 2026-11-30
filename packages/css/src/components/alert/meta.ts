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
  "noJs": "The close control is a form/link handled by the server.",
  "a11y": [
    "role=\"status\" for info and success, role=\"alert\" for warning and danger."
  ],
  "modifiers": [
    "success",
    "warning",
    "danger",
    "info",
    "banner"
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
