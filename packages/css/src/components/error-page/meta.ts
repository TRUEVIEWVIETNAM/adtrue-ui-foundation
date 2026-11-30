import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "error-page",
  "group": "feedback",
  "title": {
    "vi": "Trang lỗi",
    "en": "Error page"
  },
  "summary": {
    "vi": "Trang lỗi 403, 404, 500 với lối thoát rõ ràng.",
    "en": "403, 404 and 500 pages with a clear way out."
  },
  "use": {
    "vi": [
      "Không có quyền, không tìm thấy, lỗi máy chủ"
    ],
    "en": [
      "Forbidden, not found, server error"
    ]
  },
  "avoid": {
    "vi": [
      "Lỗi trong một khối (dùng alert)"
    ],
    "en": [
      "Errors inside a block (use alert)"
    ]
  },
  "root": "at-error-page",
  "noJs": "Fully static.",
  "a11y": [
    "The title is the page's h1."
  ],
  "elements": [
    "code",
    "title",
    "text",
    "actions"
  ],
  "aria": [],
  "modifiers": [],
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
