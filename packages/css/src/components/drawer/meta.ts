import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "drawer",
  "group": "overlay",
  "title": {
    "vi": "Ngăn kéo",
    "en": "Drawer"
  },
  "summary": {
    "vi": "Bảng trượt từ cạnh phải, rộng 400px (toàn màn hình trên điện thoại).",
    "en": "Panel sliding from the right, 400px wide (full screen on phones)."
  },
  "use": {
    "vi": [
      "Sửa nhanh, xem chi tiết mà vẫn thấy danh sách"
    ],
    "en": [
      "Quick edit or details while keeping the list in view"
    ]
  },
  "avoid": {
    "vi": [
      "Việc ngắn một câu hỏi (dùng confirm)"
    ],
    "en": [
      "One-question tasks (use confirm)"
    ]
  },
  "root": "at-drawer",
  "refs": { "ant": "Drawer", "carbon": "—" },
  "mantine": "core/drawer",
  "a11y": [
    "Same as dialog."
  ],
  "modifiers": [
    "start"
  ],
  "elements": [
    "header",
    "title",
    "body",
    "footer"
  ],
  "aria": [
    {
      "selector": ".at-drawer",
      "requires": [
        "aria-labelledby|aria-label"
      ],
      "message": "dialog needs a name"
    },
    {
      "selector": "[data-at-dialog-open]",
      "requires": [
        "aria-haspopup"
      ],
      "message": "dialog trigger needs aria-haspopup=dialog"
    }
  ],
  "behavior": "dialog",
  "noJs": "Same as dialog: a route renders <dialog open> in the flow.",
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
