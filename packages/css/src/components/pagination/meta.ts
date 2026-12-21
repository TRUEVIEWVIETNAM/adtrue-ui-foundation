import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "pagination",
  "group": "navigation",
  "title": {
    "vi": "Phân trang",
    "en": "Pagination"
  },
  "summary": {
    "vi": "Chuyển trang danh sách; trên điện thoại chỉ còn “Trang 3 / 12” và hai nút.",
    "en": "Page through a list; on phones only “Page 3 / 12” and two buttons."
  },
  "use": {
    "vi": [
      "Danh sách dài trả về theo trang"
    ],
    "en": [
      "Long server-paged lists"
    ]
  },
  "avoid": {
    "vi": [
      "Vài mục (hiện hết)",
      "Chuyển giữa từng bản ghi (mục 2 / 142): dùng record pager của button-group"
    ],
    "en": [
      "A few items (show them all)",
      "Moving between single records (item 2 of 142): use the record pager of button-group"
    ]
  },
  "root": "at-pagination",
  "refs": { "ant": "Pagination", "carbon": "Pagination" },
  "mantine": "core/pagination",
  "noJs": "Fully static.",
  "a11y": [
    "Mark the current page with aria-current=\"page\".",
    "On the first page the previous control, and on the last page the next control, is an inert <span class=\"at-pagination__prev\" aria-hidden=\"true\"> (or __next) holding only the icon: no href, no label, not focusable. React's Pagination does this from page / count.",
    "Page links keep the list's other query parameters (filters, sort): ?search=LED&page=2, not ?page=2. In React pass hrefFor."
  ],
  "elements": [
    "prev",
    "next",
    "list",
    "page",
    "ellipsis",
    "summary"
  ],
  "aria": [
    { "selector": ".at-pagination__prev[aria-disabled=\"true\"], .at-pagination__next[aria-disabled=\"true\"], .at-pagination__page[aria-disabled=\"true\"]", "requires": ["role"], "forbids": ["href"], "message": "a disabled link has role=\"link\" (or its own role) and no href (state-debt §5)" },
    {
      "selector": ".at-pagination",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "pagination nav needs aria-label"
    },
    {
      "selector": "a.at-pagination__prev, a.at-pagination__next",
      "requires": [
        "aria-label"
      ],
      "message": "prev/next need aria-label"
    }
  ],
  "modifiers": [
    "sm",
    "lg",
    "start"
  ],
  "stateExemptions": [{ "id": "disabled", "reason": {"vi": "Mũi tên ở trang đầu / cuối đã thành span aria-hidden không nhận focus (PaginationPrev / PaginationNext disabled); không có trường hợp khoá nào khác.", "en": "At the first / last page the arrow becomes an inert span aria-hidden (PaginationPrev / PaginationNext disabled); there is no other locked case."} }],
  "states": [
    { "id": "selected", "attr": "aria-current", "values": ["page"], "meaning": "The current page" }
  ],
  "parents": [],
  "mistakes": [
    {
      "bad": "<a class=\"at-pagination__prev\" aria-disabled=\"true\">…</a> on page 1",
      "good": "<span class=\"at-pagination__prev\" aria-hidden=\"true\"><svg class=\"at-icon\" …></svg></span>",
      "why": "An <a> without href has no role, so aria-disabled is not allowed on it (axe: aria-prohibited-attr); an inert, hidden glyph keeps the layout and is skipped by screen readers."
    },
    {
      "bad": "<a class=\"at-pagination__page\" href=\"?page=2\"> on a filtered list",
      "good": "<a class=\"at-pagination__page\" href=\"?search=LED&amp;status=online&amp;page=2\">",
      "why": "Paging must not drop the filters the user chose."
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
    },
    {
      "id": "first",
      "title": {
        "vi": "Trang đầu, giữ bộ lọc",
        "en": "First page, filters kept"
      },
      "file": "first.html"
    },
    {
      "id": "start",
      "title": {
        "vi": "Canh trái",
        "en": "Start-aligned"
      },
      "file": "start.html"
    }
  ]
});
