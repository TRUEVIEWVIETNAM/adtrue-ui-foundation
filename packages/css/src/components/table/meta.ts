import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "table",
  "group": "data",
  "title": {
    "vi": "Bảng dữ liệu",
    "en": "Data table"
  },
  "summary": {
    "vi": "Bảng chữ 14px, sắp xếp, chọn dòng, ẩn/hiện cột; tự chuyển thành thẻ trên điện thoại.",
    "en": "14px table with sorting, row selection and column toggles; becomes cards on phones."
  },
  "use": {
    "vi": [
      "Danh sách nhiều đối tượng có nhiều thuộc tính"
    ],
    "en": [
      "Lists of many items with several attributes"
    ]
  },
  "avoid": {
    "vi": [
      "Một đối tượng (dùng description list)"
    ],
    "en": [
      "A single item (use a description list)"
    ]
  },
  "root": "at-table",
  "mantine": "core/table",
  "modifiers": [
    "compact",
    "no-stack",
    "striped",
    "bordered",
    "sticky-header"
  ],
  "elements": [
    "toolbar",
    "columns",
    "bulk",
    "bulk-count",
    "select",
    "sort",
    "num",
    "actions"
  ],
  "extraClasses": [
    "at-table-wrap"
  ],
  "states": [
    {
      "attr": "aria-sort",
      "values": [
        "none",
        "ascending",
        "descending"
      ],
      "meaning": "Sort state of a column"
    },
    {
      "attr": "aria-selected",
      "values": [
        "true"
      ],
      "meaning": "Selected row (set by JS)"
    }
  ],
  "aria": [
    {
      "selector": ".at-table th",
      "requires": [
        "scope"
      ],
      "message": "every th needs scope"
    },
    {
      "selector": ".at-table:not(.at-table--no-stack) tbody td",
      "requires": [
        "data-label"
      ],
      "message": "cells need data-label so the phone card layout can label them"
    }
  ],
  "behavior": "table",
  "noJs": "Sort headers are links (?sort=…) the server handles; selection checkboxes submit with the form; the bulk bar and column toggles need JS.",
  "a11y": [
    "Give the table a <caption> (visually hidden with at-sr-only if needed).",
    "Sortable headers carry aria-sort.",
    "Row checkboxes have aria-label naming the row."
  ],
  "mistakes": [
    {
      "bad": "<td>Online</td> without data-label",
      "good": "<td data-label=\"Trạng thái\">Online</td>",
      "why": "On phones each cell shows its label from data-label."
    }
  ],
  "parents": [],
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
