import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "skip-link",
  "title": {
    "vi": "Liên kết bỏ qua",
    "en": "Skip link"
  },
  "summary": {
    "vi": "Liên kết đầu trang, chỉ hiện khi nhận focus bàn phím, nhảy thẳng tới nội dung chính.",
    "en": "The first link of the page, shown only on keyboard focus, jumping straight to the main content."
  },
  "use": {
    "vi": [
      "Mọi trang có thanh bên hoặc topbar: đặt làm phần tử đầu tiên của at-shell"
    ],
    "en": [
      "Every page with a sidebar or topbar: the first element of at-shell"
    ]
  },
  "avoid": {
    "vi": [
      "Liên kết nhảy trong nội dung (dùng link thường)"
    ],
    "en": [
      "Jump links inside the content (use a plain link)"
    ]
  },
  "root": "at-skip-link",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Link \"Bỏ qua tới nội dung\" cho người dùng bàn phím; Carbon có trong UI shell, Ant không có.", "en": "\"Skip to content\" link for keyboard users; Carbon has it inside the UI shell, Ant has none." } },
  "group": "layout",
  "noJs": "Fully static.",
  "a11y": [
    "First focusable element of the page; href points at the id of the main area (at-shell__main).",
    "Hidden like at-sr-only until it gets focus, then shown above the topbar with the focus ring."
  ],
  "elements": [],
  "aria": [],
  "modifiers": [],
  "states": [],
  "parents": [],
  "mistakes": [
    {
      "bad": "display: none or hidden on the skip link",
      "good": "<a class=\"at-skip-link\" href=\"#content\"> as the first child of at-shell",
      "why": "A hidden link cannot take focus; at-skip-link stays in the tab order and only shows on focus."
    }
  ],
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
