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
  "states": [],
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
