import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "dialog",
  "group": "overlay",
  "title": {
    "vi": "Hộp thoại",
    "en": "Dialog"
  },
  "summary": {
    "vi": "Hộp thoại modal dùng <dialog> gốc: giữ focus, Esc để đóng, trả focus về nút mở.",
    "en": "Modal built on native <dialog>: traps focus, closes on Esc, returns focus."
  },
  "use": {
    "vi": [
      "Việc ngắn cần làm trọn mà không rời trang"
    ],
    "en": [
      "Short tasks completed without leaving the page"
    ]
  },
  "avoid": {
    "vi": [
      "Nội dung dài, cần cuộn nhiều (dùng trang riêng hoặc drawer)"
    ],
    "en": [
      "Long scrolling content (use a page or drawer)"
    ]
  },
  "root": "at-dialog",
  "refs": { "ant": "Modal", "carbon": "Modal" },
  "mantine": "core/modal",
  "a11y": [
    "Name it with aria-labelledby; closing returns focus to the trigger (or to <main> if the trigger is gone)."
  ],
  "modifiers": [
    "sm",
    "md",
    "lg"
  ],
  "elements": [
    "header",
    "title",
    "body",
    "footer"
  ],
  "aria": [
    {
      "selector": ".at-dialog",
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
  "noJs": "The trigger links to a route that renders <dialog open> in the page flow.",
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
