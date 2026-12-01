import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "tree",
  "group": "data",
  "title": {
    "vi": "Cây",
    "en": "Tree"
  },
  "summary": {
    "vi": "Danh sách phân cấp mở / đóng được, dựng trên <details>.",
    "en": "Expandable hierarchy built on <details>."
  },
  "use": {
    "vi": [
      "Nhóm màn hình theo vùng, thư mục media"
    ],
    "en": [
      "Screen groups by region, media folders"
    ]
  },
  "avoid": {
    "vi": [
      "Danh sách phẳng (dùng list)"
    ],
    "en": [
      "Flat lists (use list)"
    ]
  },
  "root": "at-tree",
  "mantine": "core/tree",
  "noJs": "<details>/<summary> expand and collapse; leaves are links.",
  "a11y": [
    "With JS: role=tree/treeitem/group, aria-expanded, aria-level; Arrow keys move, Right/Left expand/collapse."
  ],
  "elements": [
    "item",
    "group",
    "label",
    "children",
    "leaf"
  ],
  "aria": [
    {
      "selector": ".at-tree",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "tree needs a name"
    }
  ],
  "behavior": "tree",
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
