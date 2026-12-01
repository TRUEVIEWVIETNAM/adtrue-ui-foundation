import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "search",
  "title": {
    "vi": "Tìm kiếm",
    "en": "Search"
  },
  "summary": {
    "vi": "Ô tìm kiếm có icon và nút xoá (khi có JS).",
    "en": "Search field with an icon and a clear button (with JS)."
  },
  "use": {
    "vi": [
      "Lọc danh sách, tìm trong trang"
    ],
    "en": [
      "Filtering a list, searching a page"
    ]
  },
  "avoid": {
    "vi": [
      "Ô nhập thường trong form"
    ],
    "en": [
      "Regular form inputs"
    ]
  },
  "root": "at-search",
  "mantine": "core/text-input",
  "group": "input",
  "noJs": "type=\"search\" keeps the browser's own clear control; the AdTRUE clear button stays hidden.",
  "a11y": [
    "role=\"search\" landmark with a name."
  ],
  "elements": [
    "input",
    "clear"
  ],
  "behavior": "search",
  "aria": [
    {
      "selector": ".at-search",
      "requires": [
        "role",
        "aria-label|aria-labelledby"
      ],
      "message": "search form needs role=search and a name"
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
