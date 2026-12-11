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
      "Các bước tuần tự (dùng stepper)",
      "Đổi view hoặc query trong cùng trang (?range=): dùng segmented hoặc tabs pills; tabs là để sang trang khác"
    ],
    "en": [
      "Sequential steps (use stepper)",
      "A different view or query of the same page (?range=): use segmented or pills; tabs move to another page"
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
    "pills",
    "flush"
  ],
  "parents": [],
  "mistakes": [
    {
      "bad": "role=\"tab\" (or a tab panel) for filter buttons that change the data shown on the page",
      "good": "<button type=\"button\" aria-pressed=\"true|false\"> in at-tabs--pills, list as role=\"group\" with aria-label, no panel; add at-tabs--flush in a toolbar row",
      "why": "Filters change the data shown, they do not switch panels; a toggle button says that to screen readers, and flush drops the gap meant for a panel so the row lines up."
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
      "id": "pills",
      "title": {
        "vi": "Dạng pill",
        "en": "Pills"
      },
      "file": "pills.html"
    },
    {
      "id": "toolbar",
      "title": {
        "vi": "Tabs trong thanh công cụ",
        "en": "Tabs in a toolbar"
      },
      "file": "toolbar.html"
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
