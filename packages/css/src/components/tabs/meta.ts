import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "tabs",
  "group": "navigation",
  "title": {
    "vi": "Thẻ tab",
    "en": "Tabs"
  },
  "summary": {
    "vi": "Chuyển giữa các phần của cùng một trang; không có JS thì mỗi tab là một link.",
    "en": "Switch between sections of one page; without JS each tab is a link."
  },
  "use": {
    "vi": [
      "Các phần cùng cấp của một đối tượng (Thông tin, Lịch phát, Nhật ký)"
    ],
    "en": [
      "Sibling sections of one item (Info, Schedule, Log)"
    ]
  },
  "avoid": {
    "vi": [
      "Các bước tuần tự (dùng stepper)"
    ],
    "en": [
      "Sequential steps (use stepper)"
    ]
  },
  "root": "at-tabs",
  "mantine": "core/tabs",
  "noJs": "Tabs are links (?tab=…); the server renders the active panel and marks the tab aria-current=\"page\".",
  "a11y": [
    "With JS: role=tablist/tab/tabpanel, aria-selected, roving tabindex, Arrow Left/Right, Home/End."
  ],
  "elements": [
    "list",
    "tab",
    "panel"
  ],
  "states": [
    {
      "attr": "aria-current",
      "values": [
        "page"
      ],
      "meaning": "Active tab without JS"
    },
    {
      "attr": "aria-selected",
      "values": [
        "true",
        "false"
      ],
      "meaning": "Active tab with JS"
    }
  ],
  "aria": [
    {
      "selector": ".at-tabs__list",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "tab list needs a name"
    }
  ],
  "behavior": "tabs",
  "modifiers": [
    "pills"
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
      "id": "pills",
      "title": {
        "vi": "Dạng pill",
        "en": "Pills"
      },
      "file": "pills.html"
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
