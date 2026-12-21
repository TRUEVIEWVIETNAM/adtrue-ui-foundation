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
  "refs": { "ant": "—", "carbon": "Search" },
  "mantine": "core/text-input",
  "group": "input",
  "noJs": "type=\"search\" keeps the browser's own clear control; the AdTRUE clear button stays hidden.",
  "a11y": [
    "role=\"search\" landmark with a name: name the role=\"search\" form itself (aria-label); the input may repeat the same name. AT-ARIA-01 checks the form."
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
  "requiredStates": ["loading"],
  "states": [
    { "id": "loading", "attr": "aria-busy", "values": ["true"], "meaning": "Results loading: aria-busy on at-search; a spinner replaces the clear button" },
    { "id": "disabled", "attr": "disabled", "meaning": "Cannot be used; the field looks like a disabled at-input" },
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "Wrong value: aria-invalid and aria-describedby on the field; the message sits in at-field__error" },
    { "id": "readonly", "attr": "readonly", "meaning": "Read-only: readable and copyable, still submitted; interactive parts hidden" }
  ],
  "parents": [],
  "mistakes": [
    {
      "bad": "aria-label only on the input of a role=\"search\" block",
      "good": "<form class=\"at-search\" role=\"search\" aria-label=\"Tìm lịch phát\"> with the input labelled too",
      "why": "A landmark without a name is listed as just \"search\" and cannot be told apart from the page's other search."
    }
  ],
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
