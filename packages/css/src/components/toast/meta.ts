import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "toast",
  "group": "feedback",
  "title": {
    "vi": "Thông báo nổi",
    "en": "Toast"
  },
  "summary": {
    "vi": "Thông báo ngắn ở góc màn hình, tự ẩn sau 5 giây (dừng khi hover hoặc focus).",
    "en": "A brief notice in a corner, auto-hides after 5s (paused on hover or focus)."
  },
  "use": {
    "vi": [
      "Xác nhận thao tác vừa xong"
    ],
    "en": [
      "Confirm an action just completed"
    ]
  },
  "avoid": {
    "vi": [
      "Lỗi cần xử lý (dùng alert trong trang)"
    ],
    "en": [
      "Errors that need action (use an in-page alert)"
    ]
  },
  "root": "at-toast",
  "refs": { "ant": "Message", "carbon": "—" },
  "mantine": "x/notifications",
  "a11y": [
    "Call AdtrueUI.toast({ message, status, action? }); errors use role=\"alert\"."
  ],
  "modifiers": [
    "success",
    "warning",
    "danger",
    "info"
  ],
  "elements": [
    "dot",
    "text",
    "action"
  ],
  "extraClasses": [
    "at-toaster"
  ],
  "aria": [
    {
      "selector": ".at-toaster",
      "requires": [
        "role",
        "aria-label"
      ],
      "message": "toaster needs role=region and a name"
    },
    {
      "selector": ".at-toast",
      "requires": [
        "role"
      ],
      "message": "toast needs role=status (role=alert for errors)"
    }
  ],
  "behavior": "toast",
  "noJs": "Render the message server-side as an at-alert (flash message).",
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
