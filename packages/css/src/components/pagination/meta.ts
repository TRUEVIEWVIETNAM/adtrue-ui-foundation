import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "pagination",
  "group": "navigation",
  "title": {
    "vi": "Phân trang",
    "en": "Pagination"
  },
  "summary": {
    "vi": "Chuyển trang danh sách; trên điện thoại chỉ còn “Trang 3 / 12” và hai nút.",
    "en": "Page through a list; on phones only “Page 3 / 12” and two buttons."
  },
  "use": {
    "vi": [
      "Danh sách dài trả về theo trang"
    ],
    "en": [
      "Long server-paged lists"
    ]
  },
  "avoid": {
    "vi": [
      "Vài mục (hiện hết)"
    ],
    "en": [
      "A few items (show them all)"
    ]
  },
  "root": "at-pagination",
  "noJs": "Fully static.",
  "a11y": [
    "Mark the current page with aria-current=\"page\"."
  ],
  "elements": [
    "prev",
    "next",
    "list",
    "page",
    "ellipsis",
    "summary"
  ],
  "aria": [
    {
      "selector": ".at-pagination",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "pagination nav needs aria-label"
    },
    {
      "selector": ".at-pagination__prev, .at-pagination__next",
      "requires": [
        "aria-label"
      ],
      "message": "prev/next need aria-label"
    }
  ],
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
