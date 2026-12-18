import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "breadcrumb",
  "group": "navigation",
  "title": {
    "vi": "Đường dẫn",
    "en": "Breadcrumb"
  },
  "summary": {
    "vi": "Cho biết trang hiện tại nằm ở đâu. Trên điện thoại chỉ còn mục cha gần nhất.",
    "en": "Shows where the current page sits. On phones only the nearest parent remains."
  },
  "use": {
    "vi": [
      "Trang chi tiết, trang con từ cấp 2 trở xuống"
    ],
    "en": [
      "Detail pages and pages two or more levels deep"
    ]
  },
  "avoid": {
    "vi": [
      "Trang cấp đầu (đã có sidebar)"
    ],
    "en": [
      "Top-level pages (the sidebar already shows them)"
    ]
  },
  "root": "at-breadcrumb",
  "refs": { "ant": "Breadcrumb", "carbon": "Breadcrumb" },
  "mantine": "core/breadcrumbs",
  "elements": [
    "list",
    "item",
    "link",
    "current"
  ],
  "stateExemptions": [{ "id": "disabled", "reason": {"vi": "Mục cuối là trang hiện tại; không có mục nào bị khoá.", "en": "The last item is the current page; no item is ever locked."} }],
  "states": [
    {
      "id": "selected", "attr": "aria-current",
      "values": [
        "page"
      ],
      "meaning": "Current page (last item)"
    }
  ],
  "aria": [
    {
      "selector": ".at-breadcrumb",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "breadcrumb nav needs aria-label"
    },
    {
      "selector": ".at-breadcrumb__current",
      "requires": [
        "aria-current"
      ],
      "message": "current item needs aria-current=page"
    }
  ],
  "noJs": "Fully static.",
  "a11y": [
    "Use <nav aria-label> with an <ol>; separators are CSS and not read out."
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
