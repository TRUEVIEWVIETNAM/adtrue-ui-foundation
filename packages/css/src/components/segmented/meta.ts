import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "segmented",
  "group": "input",
  "title": {
    "vi": "Chọn đoạn",
    "en": "Segmented control"
  },
  "summary": {
    "vi": "Nhóm 2–5 lựa chọn loại trừ nhau, dựng trên radio gốc.",
    "en": "2–5 mutually exclusive options built on native radios."
  },
  "use": {
    "vi": [
      "Đổi chế độ xem (Ngày / Tuần / Tháng)",
      "Cùng trang, đổi view hoặc query (?range=): dùng segmented dạng link (a.at-segmented__label aria-current). Sang trang khác: dùng tabs"
    ],
    "en": [
      "Switch views (Day / Week / Month)",
      "Same page, different view or query (?range=): segmented links (a.at-segmented__label aria-current). Another page: tabs"
    ]
  },
  "avoid": {
    "vi": [
      "Điều hướng giữa trang (dùng tabs)",
      "Hàng bộ lọc có số đếm hoặc hơn 5 lựa chọn (dùng quick-filter)",
      "Điền sẵn giá trị hay dùng cho ô của form (dùng preset)"
    ],
    "en": [
      "Navigating between pages (use tabs)",
      "A filter row with counts or more than 5 choices (use quick-filter)",
      "Filling form fields with a common value (use preset)"
    ]
  },
  "root": "at-segmented",
  "mantine": "core/segmented-control",
  "noJs": "Fully static.",
  "a11y": [
    "Native radios: arrow keys move the selection."
  ],
  "elements": [
    "item",
    "input",
    "label"
  ],
  "aria": [
    {
      "selector": ".at-segmented:not(nav)",
      "requires": [
        "role",
        "aria-label|aria-labelledby"
      ],
      "message": "segmented needs role=radiogroup and a name"
    },
    {
      "selector": "nav.at-segmented",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "segmented links (nav) need a name"
    }
  ],
  "modifiers": [
    "sm",
    "lg"
  ],
  "states": [
    { "id": "disabled", "attr": "disabled", "meaning": "Option cannot be picked; muted" }
  ],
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
      "id": "links",
      "title": {
        "vi": "Đổi view qua URL",
        "en": "View links"
      },
      "file": "links.html"
    },
    {
      "id": "toolbar",
      "title": {
        "vi": "Khoảng thời gian trong thanh công cụ",
        "en": "Range in a toolbar"
      },
      "file": "toolbar.html"
    }
  ]
});
