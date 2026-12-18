import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "quick-filter",
  "title": {
    "vi": "Bộ lọc nhanh",
    "en": "Quick filter"
  },
  "summary": {
    "vi": "Hàng chọn một bộ lọc của danh sách, mỗi mục kèm số đếm (Tất cả 22 · Mất kết nối 20).",
    "en": "A row that picks one filter of a list, each item with its count (All 22 · Offline 20)."
  },
  "use": {
    "vi": [
      "Chọn một bộ lọc của danh sách tại một thời điểm, mỗi mục có số đếm (trạng thái, loại sự cố)",
      "Hơn 5 lựa chọn ngắn trên đầu bảng hoặc danh sách"
    ],
    "en": [
      "One filter of a list at a time, each with its count (status, incident type)",
      "More than 5 short choices above a table or list"
    ]
  },
  "avoid": {
    "vi": [
      "Đổi kiểu xem, 2–5 lựa chọn, không số đếm (dùng segmented)",
      "Chuyển giữa các phần của một mục (dùng tabs)",
      "Chọn nhiều giá trị trong form (dùng chip)",
      "Điền sẵn giá trị hay dùng cho ô của form (dùng preset)"
    ],
    "en": [
      "Switching views, 2–5 options, no counts (use segmented)",
      "Moving between sections of one item (use tabs)",
      "Picking several values in a form (use chip)",
      "Filling form fields with a common value (use preset)"
    ]
  },
  "root": "at-quick-filter",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Lọc danh sách theo một giá trị kèm số đếm, hơn 5 mục; Segmented không có số đếm và tối đa 5 mục, Tabs đổi phần của trang chứ không lọc.", "en": "Filters a list by one value with counts, more than 5 items; Segmented has no counts and at most 5 items, Tabs switch parts of a page rather than filter." } },
  "group": "navigation",
  "behavior": "quick-filter",
  "noJs": "Links work as plain links (each filter is a query of the page). The button form needs your own script or @adtrue/js to move aria-pressed; on phones the swipeable row does not bring the selected item into view.",
  "a11y": [
    "Links: <nav aria-label> with aria-current=\"page\" on the selected item. Buttons (filtering in place): role=\"group\" with aria-label and aria-pressed on every item.",
    "A count says its unit to screen readers in at-sr-only (\"20<span class=\\\"at-sr-only\\\"> incidents</span>\"); the tone colour is never the only sign of a problem: the label says it.",
    "Items are 36px high (32px with --sm), 44px on phones; focus-visible draws the standard 2px ring."
  ],
  "elements": [
    "list",
    "item",
    "count",
    "more"
  ],
  "aria": [
    { "selector": ".at-quick-filter__item[aria-disabled=\"true\"]", "requires": [], "forbids": ["href"], "message": "a disabled filter is a button, not a link with href (state-debt §5)" },
    {
      "selector": ".at-quick-filter",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "quick filter needs a name (aria-label)"
    },
    {
      "selector": "button.at-quick-filter__item",
      "requires": [
        "aria-pressed"
      ],
      "message": "a quick filter button needs aria-pressed"
    }
  ],
  "modifiers": [
    "sm",
    "scroll",
    "wrap"
  ],
  "extraClasses": [
    "at-quick-filter__item--danger",
    "at-quick-filter__item--warning",
    "at-quick-filter__item--empty"
  ],
  "states": [
    { "id": "disabled", "attr": "disabled", "meaning": "A filter that cannot be picked (disabled on the button); muted, not-allowed, no hover" },
    {
      "id": "selected", "attr": "aria-current",
      "values": [
        "page"
      ],
      "meaning": "Selected filter (links)"
    },
    {
      "id": "selected", "attr": "aria-pressed",
      "values": [
        "true",
        "false"
      ],
      "meaning": "Selected filter (buttons)"
    }
  ],
  "parents": [],
  "mistakes": [
    {
      "bad": "at-tabs--pills for a filter row with counts",
      "good": "<nav class=\"at-quick-filter\" aria-label=\"…\"> with at-quick-filter__item and at-quick-filter__count",
      "why": "Pills draw unselected items as grey text on nothing, so the row does not read as clickable and a count of 20 incidents looks like 0."
    },
    {
      "bad": "A solid red count on every problem item",
      "good": "at-quick-filter__item--danger (light red background, strong red text) only when the count is above 0",
      "why": "Solid colour is kept for the selected item; with 25 screens of solid red nothing stands out."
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
        "vi": "Lọc tại chỗ, cỡ nhỏ",
        "en": "In-place filter, small"
      },
      "file": "states.html",
      "interactive": true
    },
    {
      "id": "more",
      "title": {
        "vi": "Gom vào \"Thêm\"",
        "en": "Grouped under \"More\""
      },
      "file": "more.html",
      "interactive": true
    },
    {
      "id": "scroll",
      "title": {
        "vi": "Một hàng vuốt ngang trên điện thoại",
        "en": "One swipeable row on phones"
      },
      "file": "scroll.html",
      "interactive": true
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
