import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "tag",
  "group": "data",
  "title": {
    "vi": "Thẻ phân loại",
    "en": "Tag"
  },
  "summary": {
    "vi": "Nhãn có thể xoá, dùng cho bộ lọc đang áp dụng và giá trị đã chọn.",
    "en": "Removable label for active filters and selected values."
  },
  "use": {
    "vi": [
      "Bộ lọc đang áp dụng, giá trị đã chọn"
    ],
    "en": [
      "Active filters, selected values"
    ]
  },
  "avoid": {
    "vi": [
      "Trạng thái (dùng badge hoặc status dot)"
    ],
    "en": [
      "Status (use badge or status dot)"
    ]
  },
  "root": "at-tag",
  "refs": { "ant": "Tag", "carbon": "Tag" },
  "mantine": "core/pill",
  "noJs": "The remove control is a real <button>; inside a form it can submit to remove the filter server-side.",
  "a11y": [],
  "elements": [
    "label",
    "remove"
  ],
  "aria": [
    {
      "selector": ".at-tag__remove",
      "requires": [
        "aria-label"
      ],
      "message": "remove button needs aria-label with the tag name"
    }
  ],
  "modifiers": [
    "filled",
    "outline",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "gray"
  ],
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
