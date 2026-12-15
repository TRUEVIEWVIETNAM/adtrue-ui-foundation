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
      "Đổi view hoặc query trong cùng trang (?range=): dùng segmented hoặc tabs pills; tabs là để sang trang khác",
      "Hàng bộ lọc có số đếm hoặc hơn 5 lựa chọn (dùng quick-filter)"
    ],
    "en": [
      "Sequential steps (use stepper)",
      "A different view or query of the same page (?range=): use segmented or pills; tabs move to another page",
      "A filter row with counts or more than 5 choices (use quick-filter)"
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
      "bad": "Tabs with no at-tabs__panel in a toolbar row that is not an at-stack, without a modifier",
      "good": "Add at-tabs--flush when panel-less tabs sit in a toolbar row of your own; directly inside an at-stack or at-grid the gap already replaces the list's margin",
      "why": "The list keeps a 16px gap for its panel; in a row of your own that gap pushes the tabs off the line. An at-stack drops it by itself."
    },
    {
      "bad": "Tabs or pills for a range or a filter (7 / 14 / 30 ngày, Tất cả 22 · Mất kết nối 20)",
      "good": "A range or a view (7 / 14 / 30 ngày, Ngày / Tuần / Tháng): at-segmented. A list filter with counts: at-quick-filter. Tabs only for sections of one item",
      "why": "A range and a filter change the data shown, they do not move between sections; segmented and quick filter say that, look the same across the product, and read as controls."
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
