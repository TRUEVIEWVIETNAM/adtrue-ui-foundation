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
      "Đổi khoảng hoặc kiểu xem trong cùng trang (?range=): dùng segmented; tabs là để sang trang khác",
      "Hàng bộ lọc có số đếm hoặc hơn 5 lựa chọn (dùng quick-filter)",
      "Điền sẵn giá trị hay dùng cho ô của form (dùng preset)"
    ],
    "en": [
      "Sequential steps (use stepper)",
      "A different range or view of the same page (?range=): use segmented; tabs move to another page",
      "A filter row with counts or more than 5 choices (use quick-filter)",
      "Filling form fields with a common value (use preset)"
    ]
  },
  "root": "at-tabs",
  "refs": { "ant": "Tabs", "carbon": "Tabs" },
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
    { "id": "disabled", "attr": "aria-disabled", "values": ["true"], "meaning": "Cannot be used: aria-disabled=\"true\" and no href on a link (disabled on a button); muted, not-allowed, no hover" },
    {
      "id": "selected", "attr": "aria-current",
      "values": [
        "page"
      ],
      "meaning": "Active tab without JS"
    },
    {
      "id": "selected", "attr": "aria-selected",
      "values": [
        "true",
        "false"
      ],
      "meaning": "Active tab with JS"
    }
  ],
  "aria": [
    { "selector": ".at-tabs__tab[aria-disabled=\"true\"]", "requires": ["role"], "forbids": ["href"], "message": "a disabled link has role=\"link\" (or its own role) and no href (state-debt §5)" },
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
  "deprecated": [
    {
      "modifier": "pills",
      "since": "1.18",
      "use": {
        "vi": "dùng segmented cho khoảng hoặc kiểu xem, quick-filter cho bộ lọc của danh sách, preset để điền sẵn ô của form",
        "en": "use segmented for a range or view, quick-filter for a list filter, preset to fill form fields"
      }
    }
  ],
  "parents": [],
  "mistakes": [
    {
      "bad": "Tabs with no at-tabs__panel in a toolbar row that is not an at-stack, without a modifier",
      "good": "Add at-tabs--flush when panel-less tabs sit in a toolbar row of your own; directly inside an at-stack or at-grid the gap already replaces the list's margin",
      "why": "The list keeps a 16px gap for its panel; in a row of your own that gap pushes the tabs off the line. An at-stack drops it by itself."
    },
    {
      "bad": "Tabs for a range or a filter (7 / 14 / 30 ngày, Tất cả 22 · Mất kết nối 20)",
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
