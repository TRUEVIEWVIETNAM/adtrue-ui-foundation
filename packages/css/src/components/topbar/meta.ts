import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "topbar",
  "group": "navigation",
  "title": {
    "vi": "Thanh trên",
    "en": "Top bar"
  },
  "summary": {
    "vi": "Thanh ngang 56px phía trên nội dung: nút menu (điện thoại), tên công ty, tìm kiếm, tài khoản.",
    "en": "56px bar above the content: menu button (phones), company, search, account."
  },
  "use": {
    "vi": [
      "Đầu vùng nội dung trong khung ứng dụng"
    ],
    "en": [
      "Top of the content area in the app shell"
    ]
  },
  "avoid": {
    "vi": [
      "Đặt tiêu đề trang ở đây (dùng page header)"
    ],
    "en": [
      "Page titles (use the page header)"
    ]
  },
  "root": "at-topbar",
  "refs": { "ant": "—", "carbon": "UI shell header" },
  "elements": [
    "menu",
    "title",
    "spacer",
    "action",
    "crumb",
    "sep",
    "current",
    "search",
    "search-label"
  ],
  "aria": [
    {
      "selector": ".at-topbar__menu, .at-topbar__action, .at-topbar__search",
      "requires": [
        "aria-label"
      ],
      "message": "icon-only and collapsible topbar controls need aria-label"
    }
  ],
  "noJs": "Fully static; the menu link targets #at-nav.",
  "a11y": [
    "Icon-only controls need aria-label."
  ],
  "modifiers": [],
  "stateExemptions": [{ "id": "disabled", "reason": {"vi": "Topbar chỉ chứa tiêu đề, breadcrumb và nút; trạng thái khoá nằm trên từng nút bên trong.", "en": "The topbar only holds the title, crumbs and buttons; a locked state lives on each button inside."} }],
  "states": [
    { "id": "selected", "attr": "aria-current", "values": ["page"], "meaning": "The current page, on at-topbar__current" }
  ],
  "parents": [],
  "mistakes": [
    {
      "bad": "<header class=\"at-topbar\"><span class=\"at-topbar__spacer\"></span><span>user@company.vn</span><form action=\"/logout\"><button class=\"at-btn\">Đăng xuất</button></form></header>",
      "good": "<header class=\"at-topbar\"><span class=\"at-topbar__title\">Công ty ATT Việt Nam</span><span class=\"at-topbar__spacer\"></span><details class=\"at-menu at-menu--end\" data-at-menu>…</details></header>",
      "why": "Always keep product/company context on the left and put user name, email and sign-out inside the account menu (AT-TOPBAR-01)."
    },
    {
      "bad": "<header class=\"at-topbar\"><span class=\"at-topbar__title\">Công ty ATT Việt Nam</span><span class=\"at-topbar__spacer\"></span><a class=\"at-btn at-btn--filled\" href=\"new\">Thêm màn hình</a></header>",
      "good": "<header class=\"at-topbar\">…</header> <!-- Page CTAs go in .at-page-header__actions -->",
      "why": "Topbar holds global tools (search, assistant, account menu); page primary actions belong in the page header (AT-TOPBAR-01)."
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
      "id": "account",
      "title": {
        "vi": "Menu tài khoản",
        "en": "Account menu"
      },
      "file": "account.html"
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
