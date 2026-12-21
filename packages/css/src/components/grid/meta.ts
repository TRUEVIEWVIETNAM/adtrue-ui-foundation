import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "grid",
  "group": "layout",
  "title": {
    "vi": "Lưới",
    "en": "Grid"
  },
  "summary": {
    "vi": "Lưới 2–4 cột, một cột trên điện thoại.",
    "en": "A 2–4 column grid that becomes one column on phones."
  },
  "use": {
    "vi": [
      "Xếp các thẻ cùng cấp"
    ],
    "en": [
      "Lay out sibling cards"
    ]
  },
  "avoid": {
    "vi": [
      "Bảng dữ liệu (dùng table)",
      "Hai vùng người dùng cần kéo để đổi tỉ lệ (dùng splitter)"
    ],
    "en": [
      "Tabular data (use a table)",
      "Two panes people need to resize (use splitter)"
    ]
  },
  "root": "at-grid",
  "refs": { "ant": "Grid", "carbon": "—" },
  "mantine": "core/grid",
  "modifiers": [
    "cols-2",
    "cols-3",
    "cols-4",
    "dense",
    "main-aside",
    "aside-main"
  ],
  "elements": [
    "cell"
  ],
  "noJs": "Fully static.",
  "a11y": [
    "Layout only; keep DOM order equal to visual order."
  ],
  "states": [],
  "aria": [],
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
    },
    {
      "id": "main-aside",
      "title": {
        "vi": "Cột chính và cột phụ",
        "en": "Main and aside"
      },
      "file": "main-aside.html"
    }
  ]
});
