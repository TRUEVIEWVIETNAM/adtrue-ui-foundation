import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "list",
  "group": "data",
  "title": {
    "vi": "Danh sách",
    "en": "List"
  },
  "summary": {
    "vi": "Danh sách dòng có tiêu đề, thông tin phụ và thao tác.",
    "en": "Rows with a title, meta and actions."
  },
  "use": {
    "vi": [
      "Danh sách ngắn không cần cột"
    ],
    "en": [
      "Short lists without columns"
    ]
  },
  "avoid": {
    "vi": [
      "Dữ liệu nhiều cột (dùng table)"
    ],
    "en": [
      "Multi-column data (use table)"
    ]
  },
  "root": "at-list",
  "mantine": "core/list",
  "noJs": "Fully static.",
  "a11y": [],
  "elements": [
    "item",
    "body",
    "title",
    "meta",
    "actions",
    "link"
  ],
  "states": [
    {
      "attr": "aria-selected",
      "values": [
        "true"
      ],
      "meaning": "Selected row in an interactive list"
    }
  ],
  "aria": [
    {
      "selector": ".at-list[role='listbox'] .at-list__item",
      "requires": [
        "role",
        "aria-selected"
      ],
      "message": "listbox items need role=option and aria-selected"
    }
  ],
  "modifiers": [],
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
