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
  "deprecatedComponent": {
    "since": "1.19.0",
    "use": { "vi": "dùng at-result với at-result__code", "en": "use at-result with at-result__code" },
    "map": { "at-error-page": "at-result", "at-error-page__code": "at-result__code", "at-error-page__title": "at-result__title", "at-error-page__text": "at-result__text", "at-error-page__actions": "at-result__actions" }
  },
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Trang lỗi 403, 404, 500; đã thay bằng Result có mã lỗi (Ant Result).", "en": "The 403, 404, 500 page; replaced by Result with an error code (Ant Result)." } },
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
