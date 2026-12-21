import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "notification",
  "title": {
    "vi": "Thông báo",
    "en": "Notification"
  },
  "summary": {
    "vi": "Khối thông báo có icon, tiêu đề, nội dung và nút đóng.",
    "en": "Notice card with icon, title, text and a close button."
  },
  "use": {
    "vi": [
      "Kết quả đồng bộ, việc chạy nền, thông báo trong trang"
    ],
    "en": [
      "Sync results, background jobs, in-page notices"
    ]
  },
  "avoid": {
    "vi": [
      "Thông báo tự ẩn sau vài giây (dùng toast)",
      "Cảnh báo gắn với nội dung (dùng alert)"
    ],
    "en": [
      "Auto-dismissing messages (use toast)",
      "Warnings tied to content (use alert)"
    ]
  },
  "root": "at-notification",
  "refs": { "ant": "Notification", "carbon": "—" },
  "mantine": "core/notification",
  "group": "feedback",
  "noJs": "Fully static; the close button needs JS (leave it out, or use a link that reloads without the notice).",
  "a11y": [
    "role=\"status\"; danger uses role=\"alert\".",
    "The close button is named \"Đóng\"."
  ],
  "elements": [
    "body",
    "title",
    "text",
    "close"
  ],
  "behavior": "notification",
  "aria": [],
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
